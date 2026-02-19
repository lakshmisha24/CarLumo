from rest_framework import serializers
from .models import Booking, InspectionSlot
from listings.serializers import CarListingListSerializer


class InspectionSlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = InspectionSlot
        fields = ('id', 'slot_at', 'is_booked')


class BookingSerializer(serializers.ModelSerializer):
    listing_title = serializers.CharField(source='listing.title', read_only=True)
    listing_image = serializers.SerializerMethodField()
    buyer_name = serializers.CharField(source='user.username', read_only=True)
    seller_name = serializers.CharField(source='listing.seller.username', read_only=True)
    listing_detail = CarListingListSerializer(source='listing', read_only=True)
    
    class Meta:
        model = Booking
        fields = (
            'id', 'listing', 'listing_title', 'listing_detail', 'listing_image', 
            'user', 'buyer_name', 'seller_name', 
            'slot', 'preferred_date', 'message', 'status', 'created_at', 'updated_at',
        )
        read_only_fields = ('user', 'buyer_name', 'seller_name', 'status', 'created_at', 'updated_at')

    def get_listing_image(self, obj):
        first = obj.listing.images.first()
        if first:
            if first.external_url:
                return first.external_url
            if first.image:
                request = self.context.get('request')
                return request.build_absolute_uri(first.image.url) if request else first.image.url
        return None

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        slot = validated_data.get('slot')
        instance = super().create(validated_data)
        if slot:
            slot.is_booked = True
            slot.save(update_fields=['is_booked'])
        return instance
