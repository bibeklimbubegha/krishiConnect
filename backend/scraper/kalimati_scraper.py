from __future__ import annotations

import os
import re
from dataclasses import dataclass
from datetime import date
from decimal import Decimal, InvalidOperation
from typing import Iterable, Optional

import requests
from bs4 import BeautifulSoup
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry


KALIMATI_PRICE_URL = "https://kalimatimarket.gov.np/price"


class ScraperError(RuntimeError):
    """Raised when scraping fails due to network or HTML changes."""


@dataclass(frozen=True)
class MarketPriceRecord:
    commodity_name: str
    unit: str
    min_price: Decimal
    max_price: Decimal
    avg_price: Decimal
    date_scraped: date


def _build_session() -> requests.Session:
    session = requests.Session()
    retry = Retry(
        total=3,
        connect=3,
        read=3,
        backoff_factor=0.8,
        status_forcelist=(429, 500, 502, 503, 504),
        allowed_methods=("GET",),
        raise_on_status=False,
    )
    adapter = HTTPAdapter(max_retries=retry)
    session.mount("https://", adapter)
    session.mount("http://", adapter)
    session.headers.update(
        {
            "User-Agent": (
                "KrishiConnect/1.0 (+college-project; requests; contact: local)"
            )
        }
    )
    return session


_NUM_RE = re.compile(r"[-+]?\d*\.?\d+")


def _parse_number(value: str) -> Decimal:
    """
    Extract a numeric value from a string like:
    "Rs. 120", "120", "120.5", "-", "N/A", "१२०" (non-ASCII digits may fail).
    """
    if not value:
        raise ValueError("Empty numeric field")

    v = value.strip()
    if v in {"-", "—", "N/A", "NA"}:
        raise ValueError(f"Missing numeric field: {value!r}")

    # Remove common thousands separators/currency clutter
    v = v.replace(",", "")
    match = _NUM_RE.search(v)
    if not match:
        raise ValueError(f"Could not parse numeric field: {value!r}")

    try:
        return Decimal(match.group(0))
    except (InvalidOperation, ValueError) as e:
        raise ValueError(f"Invalid numeric field: {value!r}") from e


def _normalize_header(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").strip()).lower()


def _find_daily_price_table(soup: BeautifulSoup):
    """
    Attempt to locate the 'daily price' table by checking its header row.
    We avoid relying on brittle ids/classes since the site may change.
    """
    candidates = soup.find_all("table")
    if not candidates:
        raise ScraperError("No <table> elements found on the page.")

    expected = {
        "commodity",
        "commodity name",
        "unit",
        "minimum",
        "minimum price",
        "maximum",
        "maximum price",
        "average",
        "average price",
        "avg",
        "avg price",
    }

    best_table = None
    best_score = 0
    for table in candidates:
        header_cells = table.find_all("th")
        headers = {_normalize_header(th.get_text(" ", strip=True)) for th in header_cells}
        score = sum(1 for h in headers for e in expected if e in h)
        if score > best_score:
            best_score = score
            best_table = table

    if not best_table or best_score < 4:
        raise ScraperError(
            "Could not confidently identify the daily price table (HTML structure may have changed)."
        )

    return best_table


def fetch_market_prices(
    *,
    url: str = KALIMATI_PRICE_URL,
    scraped_on: Optional[date] = None,
    timeout_s: float = 20.0,
) -> list[MarketPriceRecord]:
    """
    Fetch and parse the daily price table from Kalimati Market.
    Returns a list of MarketPriceRecord.
    """
    scraped_on = scraped_on or date.today()

    session = _build_session()
    try:
        resp = session.get(url, timeout=timeout_s)
        resp.raise_for_status()
    except requests.Timeout as e:
        raise ScraperError(f"Timeout while fetching {url}") from e
    except requests.RequestException as e:
        raise ScraperError(f"Network error while fetching {url}: {e}") from e

    soup = BeautifulSoup(resp.text, "html.parser")
    table = _find_daily_price_table(soup)

    rows = table.find_all("tr")
    if len(rows) < 2:
        raise ScraperError("Daily price table has no data rows.")

    records: list[MarketPriceRecord] = []
    for tr in rows[1:]:
        tds = tr.find_all(["td", "th"])
        if not tds:
            continue

        cols = [td.get_text(" ", strip=True) for td in tds]
        # Expected order on the site: Commodity, Unit, Min, Max, Avg (sometimes extra cols exist)
        if len(cols) < 5:
            # Skip rows that don't match the expected shape (e.g., separators)
            continue

        commodity_name = cols[0].strip()
        unit = cols[1].strip()
        if not commodity_name or not unit:
            continue

        try:
            min_price = _parse_number(cols[2])
            max_price = _parse_number(cols[3])
            avg_price = _parse_number(cols[4])
        except ValueError:
            # Skip malformed rows but keep scraping the rest
            continue

        records.append(
            MarketPriceRecord(
                commodity_name=commodity_name,
                unit=unit,
                min_price=min_price,
                max_price=max_price,
                avg_price=avg_price,
                date_scraped=scraped_on,
            )
        )

    if not records:
        raise ScraperError(
            "Parsed 0 records from the daily price table (possible HTML changes or unexpected content)."
        )

    return records


def save_records_to_django(records: Iterable[MarketPriceRecord]) -> int:
    """
    Save parsed records into the Django `MarketPrice` model.

    Uses upsert semantics on (commodity_name, unit, date_scraped).
    Returns the number of records processed.
    """
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "core.settings")

    import django  # noqa: WPS433 (runtime import for script usage)

    django.setup()

    from api.models import MarketPrice  # noqa: WPS433 (import after setup)

    count = 0
    for r in records:
        MarketPrice.objects.update_or_create(
            commodity_name=r.commodity_name,
            unit=r.unit,
            date_scraped=r.date_scraped,
            defaults={
                "min_price": r.min_price,
                "max_price": r.max_price,
                "avg_price": r.avg_price,
            },
        )
        count += 1
    return count


def run(
    *,
    url: str = KALIMATI_PRICE_URL,
    scraped_on: Optional[date] = None,
    timeout_s: float = 20.0,
    save: bool = True,
) -> list[MarketPriceRecord]:
    """
    Convenience entrypoint: fetch records and optionally save to Django DB.
    """
    records = fetch_market_prices(url=url, scraped_on=scraped_on, timeout_s=timeout_s)
    if save:
        save_records_to_django(records)
    return records


if __name__ == "__main__":
    # Run from backend/:
    #   python -m scraper.kalimati_scraper
    run()
