import os
import django
import sys

# Setup Django environment
sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'CarLumo.settings')
django.setup()

from django.contrib.auth import get_user_model
from notifications.models import Notification
from bookings.models import Booking
from listings.models import CarListing
from finance.models import FinanceApplication

User = get_user_model()

def test_notification_creation():
    print("Testing Notification Creation...")
    
    # Get or create a test user
    user, created = User.objects.get_or_create(username='testuser', email='test@test.com', defaults={'password': 'testpassword'})
    if created:
        user.set_password('testpassword')
        user.save()
        print(f"Created test user: {user.username}")
    else:
        print(f"Using existing user: {user.username}")

    # Try creating a notification manually
    try:
        n = Notification.objects.create(
            recipient=user,
            type=Notification.Type.SYSTEM,
            title="Test Notification",
            message="This is a test message",
            link="/test"
        )
        print(f"Successfully created notification: {n}")
    except Exception as e:
        print(f"Failed to create notification: {e}")
        return

    # Check if we can filter it
    count = Notification.objects.filter(recipient=user).count()
    print(f"User has {count} notifications.")

def check_field_names():
    print("\nChecking Model Fields...")
    
    # Booking
    booking_fields = [f.name for f in Booking._meta.get_fields()]
    print(f"Booking fields: {booking_fields}")
    if 'user' not in booking_fields:
        print("CRITICAL: 'user' field missing in Booking model!")
    if 'buyer' in booking_fields:
        print("Note: 'buyer' field exists in Booking model (might be confusing if logic expects 'user')")
    
    # FinanceApplication
    finance_fields = [f.name for f in FinanceApplication._meta.get_fields()]
    print(f"FinanceApplication fields: {finance_fields}")
    if 'user' not in finance_fields:
        print("CRITICAL: 'user' field missing in FinanceApplication model!")

if __name__ == '__main__':
    try:
        check_field_names()
        test_notification_creation()
    except Exception as e:
        print(f"An error occurred: {e}")
