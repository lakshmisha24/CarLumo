from django.urls import path
from .views import (
    BookingListCreateView,
    BookingDetailView,
    BookingStatusUpdateView,
    InspectionSlotListCreateView,
    PublicInspectionSlotsView,
    SellerBookingRequestsView,
)

urlpatterns = [
    path('bookings/', BookingListCreateView.as_view(), name='booking-list-create'),
    path('bookings/<int:pk>/', BookingDetailView.as_view(), name='booking-detail'),
    path('bookings/<int:pk>/status/', BookingStatusUpdateView.as_view(), name='booking-status-update'),
    path('seller/bookings/', SellerBookingRequestsView.as_view(), name='seller-booking-requests'),
    path('listings/<slug:slug>/slots/', PublicInspectionSlotsView.as_view(), name='listing-slots-public'),
    path('listings/<slug:slug>/slots/manage/', InspectionSlotListCreateView.as_view(), name='listing-slots-manage'),
]
