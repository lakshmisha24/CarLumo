from rest_framework import serializers
from .models import FinanceApplication, FinanceOffer, Transaction
from listings.serializers import CarListingListSerializer

class FinanceOfferSerializer(serializers.ModelSerializer):
    class Meta:
        model = FinanceOffer
        fields = ('id', 'bank_name', 'interest_rate', 'emi_amount', 'tenure_months')

class FinanceApplicationSerializer(serializers.ModelSerializer):
    listing_detail = CarListingListSerializer(source='listing', read_only=True)
    title = serializers.CharField(source='listing.title', read_only=True)
    offers = FinanceOfferSerializer(many=True, read_only=True)

    class Meta:
        model = FinanceApplication
        fields = (
            'id', 'listing', 'listing_detail', 'title', 'loan_amount', 'tenure_months',
            'employment_type', 'annual_income', 'status', 'offers', 'created_at', 'updated_at',
        )
        read_only_fields = ('user', 'status', 'created_at', 'updated_at')

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)

class FinanceApplicationListSerializer(serializers.ModelSerializer):
    listing_title = serializers.CharField(source='listing.title', read_only=True)
    listing_slug = serializers.SlugField(source='listing.slug', read_only=True)

    class Meta:
        model = FinanceApplication
        fields = ('id', 'listing', 'listing_title', 'listing_slug', 'loan_amount', 'status', 'created_at')

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = ['id', 'amount', 'provider_order_id', 'payment_id', 'status', 'created_at']
