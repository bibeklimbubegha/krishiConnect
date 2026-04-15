from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from .models import DiseaseDiagnosis, MarketPrice, User


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    fieldsets = (
        (None, {"fields": ("username", "password")}),
        ("Personal info", {"fields": ("first_name", "last_name", "email")}),
        ("Role", {"fields": ("role",)}),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
        ("Important dates", {"fields": ("last_login", "date_joined")}),
    )

    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("username", "password1", "password2", "role"),
            },
        ),
    )

    list_display = ("username", "email", "role", "is_staff", "is_active")
    list_filter = ("role", "is_staff", "is_active")
    search_fields = ("username", "email", "first_name", "last_name")


@admin.register(MarketPrice)
class MarketPriceAdmin(admin.ModelAdmin):
    list_display = (
        "commodity_name",
        "unit",
        "min_price",
        "max_price",
        "avg_price",
        "date_scraped",
    )
    list_filter = ("date_scraped", "unit")
    search_fields = ("commodity_name", "unit")
    ordering = ("-date_scraped", "commodity_name")


@admin.register(DiseaseDiagnosis)
class DiseaseDiagnosisAdmin(admin.ModelAdmin):
    list_display = (
        "predicted_disease_name",
        "confidence_score",
        "uploaded_by",
        "created_at",
    )
    list_filter = ("predicted_disease_name", "created_at")
    search_fields = ("predicted_disease_name", "uploaded_by__username")
    ordering = ("-created_at",)
