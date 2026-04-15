from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        FARMER = "FARMER", "Farmer"
        BUYER = "BUYER", "Buyer"

    role = models.CharField(max_length=10, choices=Role.choices)

    def __str__(self) -> str:
        display = self.get_full_name().strip() or self.username
        return f"{display} ({self.role})"


class MarketPrice(models.Model):
    commodity_name = models.CharField(max_length=120, db_index=True)
    unit = models.CharField(max_length=50)

    min_price = models.DecimalField(max_digits=12, decimal_places=2)
    max_price = models.DecimalField(max_digits=12, decimal_places=2)
    avg_price = models.DecimalField(max_digits=12, decimal_places=2)

    date_scraped = models.DateField(db_index=True)

    class Meta:
        indexes = [
            models.Index(fields=["commodity_name", "unit", "date_scraped"]),
        ]

    def __str__(self) -> str:
        return f"{self.commodity_name} ({self.unit}) on {self.date_scraped}"


class DiseaseDiagnosis(models.Model):
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="diagnoses",
    )
    leaf_image = models.ImageField(upload_to="diagnoses/leaves/")
    predicted_disease_name = models.CharField(max_length=150, db_index=True)
    confidence_score = models.DecimalField(max_digits=5, decimal_places=4)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"{self.predicted_disease_name} ({self.confidence_score})"
