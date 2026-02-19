
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'carlumo.settings')
django.setup()

from django.contrib.auth import get_user_model
from listings.models import CarListing

User = get_user_model()

def cleanup():
    print("Cleaning up test data...")
    try:
        listing = CarListing.objects.get(slug='test-listing-chat')
        listing.delete()
        print("Test listing deleted.")
    except CarListing.DoesNotExist:
        print("Test listing not found.")
    
    try:
        User.objects.filter(username__in=['test_seller', 'test_buyer']).delete()
        print("Test users deleted.")
    except Exception as e:
        print(f"Error deleting users: {e}")

if __name__ == '__main__':
    cleanup()
