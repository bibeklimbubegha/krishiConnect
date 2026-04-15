from django.urls import path

from .views import DiagnoseView, MarketPriceListView

urlpatterns = [
    path("market-prices/", MarketPriceListView.as_view(), name="market-prices"),
    path("diagnose/", DiagnoseView.as_view(), name="diagnose"),
]

