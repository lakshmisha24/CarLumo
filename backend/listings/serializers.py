from rest_framework import serializers
from .models import CarListing, CarImage, CarDocument


class CarImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarImage
        fields = ('id', 'image', 'external_url', 'order')


class CarDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarDocument
        fields = ('id', 'name', 'file', 'created_at')


class CarListingListSerializer(serializers.ModelSerializer):
    image_count = serializers.SerializerMethodField()
    first_image = serializers.SerializerMethodField()

    class Meta:
        model = CarListing
        fields = (
            'id', 'title', 'slug', 'make', 'model', 'year', 'price', 'mileage_km',
            'fuel_type', 'transmission', 'city', 'status', 'image_count', 'first_image', 'created_at',
        )

    def get_image_count(self, obj):
        return obj.images.count()

    def get_first_image(self, obj):
        first = obj.images.first()
        if first:
            if first.external_url:
                return first.external_url
            if first.image:
                request = self.context.get('request')
                return request.build_absolute_uri(first.image.url) if request else first.image.url
        return None


class CarListingDetailSerializer(serializers.ModelSerializer):
    images = CarImageSerializer(many=True, read_only=True)
    documents = CarDocumentSerializer(many=True, read_only=True)
    seller_email = serializers.EmailField(source='seller.email', read_only=True)

    class Meta:
        model = CarListing
        fields = (
            'id', 'title', 'slug', 'seller', 'seller_email', 'make', 'model', 'year', 'price',
            'mileage_km', 'fuel_type', 'transmission', 'city', 'state', 'description',
            'number_of_owners', 'accident_history', 'service_history', 'document_verified',
            'odometer_verified', 'structural_damage', 'status', 'images', 'documents',
            'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'slug', 'seller', 'status', 'created_at', 'updated_at')


class CarListingCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarListing
        fields = (
            'title', 'make', 'model', 'year', 'price', 'mileage_km', 'fuel_type', 'transmission',
            'city', 'state', 'description', 'number_of_owners', 'accident_history', 'service_history',
            'document_verified', 'odometer_verified', 'structural_damage',
        )

    def create(self, validated_data):
        validated_data['seller'] = self.context['request'].user
        return super().create(validated_data)
