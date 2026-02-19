from django.db import models
from django.conf import settings

class Notification(models.Model):
    class Type(models.TextChoices):
        BOOKING_REQUEST = 'BOOKING_REQUEST', 'Booking Request'
        BOOKING_APPROVED = 'BOOKING_APPROVED', 'Booking Approved'
        BOOKING_REJECTED = 'BOOKING_REJECTED', 'Booking Rejected'
        FINANCE_UPDATE = 'FINANCE_UPDATE', 'Finance Update'
        SYSTEM = 'SYSTEM', 'System Alert'

    id = models.AutoField(primary_key=True)
    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    type = models.CharField(max_length=20, choices=Type.choices, default=Type.SYSTEM)
    title = models.CharField(max_length=255)
    message = models.TextField()
    link = models.CharField(max_length=255, blank=True, null=True, help_text="Optional link to redirect user")
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.type} - {self.recipient.username}"
