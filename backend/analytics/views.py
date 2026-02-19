from rest_framework import generics, permissions
from rest_framework.response import Response
from django.db.models import Count, Sum
from django.utils import timezone
from listings.models import CarListing
from bookings.models import Booking
from finance.models import FinanceApplication
from users.models import User


class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (request.user.role == 'ADMIN' or request.user.is_staff)


class AnalyticsDashboardView(generics.GenericAPIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        # Listings
        listings_total = CarListing.objects.count()
        listings_pending = CarListing.objects.filter(status=CarListing.Status.PENDING).count()
        listings_approved = CarListing.objects.filter(status=CarListing.Status.APPROVED).count()
        listings_rejected = CarListing.objects.filter(status=CarListing.Status.REJECTED).count()

        # Bookings
        bookings_total = Booking.objects.count()
        bookings_confirmed = Booking.objects.filter(status=Booking.Status.APPROVED).count()
        bookings_completed = Booking.objects.filter(status=Booking.Status.COMPLETED).count()

        # Finance
        finance_total = FinanceApplication.objects.count()
        finance_approved = FinanceApplication.objects.filter(status=FinanceApplication.Status.APPROVED).count()
        finance_volume = FinanceApplication.objects.filter(
            status=FinanceApplication.Status.APPROVED
        ).aggregate(total=Sum('loan_amount'))['total'] or 0

        # Users
        users_total = User.objects.count()
        buyers = User.objects.filter(role=User.Role.BUYER).count()
        sellers = User.objects.filter(role=User.Role.SELLER).count()

        return Response({
            'listings': {
                'total': listings_total,
                'pending': listings_pending,
                'approved': listings_approved,
                'rejected': listings_rejected,
            },
            'bookings': {
                'total': bookings_total,
                'confirmed': bookings_confirmed,
                'completed': bookings_completed,
            },
            'finance': {
                'total_applications': finance_total,
                'approved': finance_approved,
                'total_volume': float(finance_volume),
            },
            'users': {
                'total': users_total,
                'buyers': buyers,
                'sellers': sellers,
            },
        })
