from rest_framework import serializers

from .models import DiseaseDiagnosis, MarketPrice


class MarketPriceSerializer(serializers.ModelSerializer):
    class Meta:
        model = MarketPrice
        fields = [
            "id",
            "commodity_name",
            "unit",
            "min_price",
            "max_price",
            "avg_price",
            "date_scraped",
        ]


class DiseaseDiagnosisSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiseaseDiagnosis
        fields = [
            "id",
            "uploaded_by",
            "leaf_image",
            "predicted_disease_name",
            "confidence_score",
            "created_at",
        ]
        read_only_fields = ["uploaded_by", "predicted_disease_name", "confidence_score", "created_at"]

