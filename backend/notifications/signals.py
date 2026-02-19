from django.db.models.signals import post_save
from django.dispatch import receiver
from bookings.models import Booking
from finance.models import FinanceApplication
from .models import Notification

@receiver(post_save, sender=Booking)
def notify_booking_update(sender, instance, created, **kwargs):
    """
    Notify Seller when a new booking is created.
    Notify Buyer when booking status changes to APPROVED or REJECTED.
    """
    if created:
        # Notify Seller of new request
        Notification.objects.create(
            recipient=instance.listing.seller,
            type=Notification.Type.BOOKING_REQUEST,
            title="New Booking Request",
            message=f"Buyer {instance.user.username} requested a test drive for {instance.listing.title}.",
            link="/seller/bookings"
        )
    else:
        # Notify Buyer of status change
        if instance.status == Booking.Status.APPROVED:
            Notification.objects.create(
                recipient=instance.user,
                type=Notification.Type.BOOKING_APPROVED,
                title="Booking Approved! 🎉",
                message=f"Your test drive for {instance.listing.title} has been approved by the seller.",
                link="/my-bookings"
            )
        elif instance.status == Booking.Status.REJECTED:
            Notification.objects.create(
                recipient=instance.user,
                type=Notification.Type.BOOKING_REJECTED,
                title="Booking Declined",
                message=f"Seller declined your request for {instance.listing.title}.",
                link="/my-bookings"
            )

@receiver(post_save, sender=FinanceApplication)
def notify_finance_update(sender, instance, created, **kwargs):
    """
    Notify User when finance application status changes.
    """
    if not created and instance.status in ['APPROVED', 'REJECTED']:
        title = "Finance Approved! 💰" if instance.status == 'APPROVED' else "Finance Application Update"
        Notification.objects.create(
            recipient=instance.user,
            type=Notification.Type.FINANCE_UPDATE,
            title=title,
            message=f"Your finance application for {instance.listing.title} is now {instance.status}.",
            link="/my-finance"
        )
