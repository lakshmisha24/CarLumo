from django.contrib import admin
from .models import InspectionSlot, Booking


@admin.register(InspectionSlot)
class InspectionSlotAdmin(admin.ModelAdmin):
    list_display = ('listing', 'slot_at', 'is_booked')


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('listing', 'user', 'status', 'preferred_date', 'created_at')
    list_filter = ('status',)
