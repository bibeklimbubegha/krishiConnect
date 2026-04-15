import { useEffect, useMemo, useState } from 'react'
import { Search, RefreshCcw, TrendingUp, CalendarDays } from 'lucide-react'
import Spinner from '../components/Spinner.jsx'
import { api } from '../lib/api.js'

function formatMoney(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—'
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(
    Number(n),
  )
}

export default function MarketPricesPage() {
  const [query, setQuery] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      // Expected backend shape (recommended):
      // GET /api/market-prices/ -> [{ commodity_name, unit, min_price, max_price, avg_price, date_scraped }]
      const res = await api.get('/api/market-prices/')
      setRows(Array.isArray(res.data) ? res.data : res.data?.results || [])
    } catch (e) {
      setError(
        e?.response?.data?.detail ||
          'Failed to load market prices. Check backend is running and CORS is configured.',
      )
      setRows([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) =>
      String(r.commodity_name || '')
        .toLowerCase()
        .includes(q),
    )
  }, [rows, query])

  const latestDate = useMemo(() => rows?.[0]?.date_scraped || '', [rows])

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-emerald-100 bg-white/80 p-6 shadow-sm">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-base font-semibold text-slate-900">
              Kalimati market prices
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Search a crop and check today’s min / max / average rates.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
            <div className="relative w-full md:w-[28rem]">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-700/70" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search crop (e.g., Tomato / आलु)"
                className="w-full rounded-2xl border border-emerald-100 bg-white px-12 py-3.5 text-base outline-none ring-emerald-200 placeholder:text-slate-400 focus:ring-4"
              />
            </div>

            <button
              onClick={load}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200/60"
            >
              <RefreshCcw className="h-5 w-5" />
              Refresh
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <TrendingUp className="h-5 w-5" />
              Items available
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {loading ? '—' : filtered.length}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Filtered by your search
            </p>
          </div>

          <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <CalendarDays className="h-5 w-5" />
              Latest date
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {latestDate || '—'}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              From Kalimati table
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-emerald-100 bg-white/80 shadow-sm">
        <div className="border-b border-emerald-100 px-6 py-4">
          <p className="text-base font-semibold text-slate-900">Daily table</p>
          <p className="mt-1 text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-900">{filtered.length}</span>{' '}
            item(s)
          </p>
        </div>

        <div className="p-6">
          {loading ? (
            <Spinner label="Fetching market prices…" />
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-base text-rose-800">
              {error}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 text-base text-emerald-900">
              No crops match your search. Try typing “Tomato”, “Potato”, or clear the search box.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-base">
                <thead className="text-sm font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Crop</th>
                    <th className="px-4 py-3">Unit</th>
                    <th className="px-4 py-3">Min</th>
                    <th className="px-4 py-3">Max</th>
                    <th className="px-4 py-3">Avg</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, idx) => (
                    <tr
                      key={`${r.commodity_name}-${r.unit}-${r.date_scraped}-${idx}`}
                      className="border-t border-emerald-50 hover:bg-emerald-50/70"
                    >
                      <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-900">
                        {r.commodity_name}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                        {r.unit}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                        {formatMoney(r.min_price)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                        {formatMoney(r.max_price)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-900">
                        {formatMoney(r.avg_price)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                        {r.date_scraped || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

