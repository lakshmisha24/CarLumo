from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import Booking, InspectionSlot
from listings.models import CarListing
from .serializers import BookingSerializer, InspectionSlotSerializer


class BookingListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BookingSerializer

    def get_queryset(self):
        # Return all bookings for the current user
        return Booking.objects.filter(user=self.request.user).select_related('listing', 'slot')


class BookingDetailView(generics.RetrieveDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BookingSerializer

    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user)


class BookingStatusUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        booking = get_object_or_404(Booking, pk=pk)
        
        # Only the seller of the listing can update the status
        if booking.listing.seller != request.user:
            return Response({'detail': 'You do not have permission to update this booking.'}, status=status.HTTP_403_FORBIDDEN)
            
        new_status = request.data.get('status')
        if new_status not in [Booking.Status.APPROVED, Booking.Status.REJECTED, Booking.Status.COMPLETED]:
             return Response({'detail': 'Invalid status update.'}, status=status.HTTP_400_BAD_REQUEST)
             
        booking.status = new_status
        booking.save(update_fields=['status', 'updated_at'])
        
        serializer = BookingSerializer(booking, context={'request': request})
        return Response(serializer.data)


class InspectionSlotListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = InspectionSlotSerializer

    def get_queryset(self):
        listing = get_object_or_404(CarListing, slug=self.kwargs['slug'], seller=self.request.user)
        return InspectionSlot.objects.filter(listing=listing, slot_at__gte=timezone.now(), is_booked=False)

    def get_listing(self):
        return get_object_or_404(CarListing, slug=self.kwargs['slug'], seller=self.request.user)

    def perform_create(self, serializer):
        serializer.save(listing=self.get_listing())


class PublicInspectionSlotsView(generics.ListAPIView):
    """List available slots for a listing (for buyers)."""
    permission_classes = [permissions.AllowAny]
    serializer_class = InspectionSlotSerializer

    def get_queryset(self):
        listing = get_object_or_404(CarListing, slug=self.kwargs['slug'], status=CarListing.Status.APPROVED)
        return InspectionSlot.objects.filter(listing=listing, slot_at__gte=timezone.now(), is_booked=False)


class SellerBookingRequestsView(generics.ListAPIView):
    """Seller: list booking requests for their listings."""
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BookingSerializer

    def get_queryset(self):
        return Booking.objects.filter(listing__seller=self.request.user).select_related('listing', 'user', 'slot')
