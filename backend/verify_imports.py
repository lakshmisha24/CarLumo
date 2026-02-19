import os
import sys
import django

# Add backend directory to sys.path explicitly
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.append(BASE_DIR)

# Set Django settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'carlumo.settings')

try:
    django.setup()
    print("Django setup successful.")
except Exception as e:
    print(f"Django setup failed: {e}")
    sys.exit(1)

# Now verify imports
try:
    from rest_framework import generics, permissions
    from rest_framework.response import Response
    from django.db.models import Count, Sum
    from django.utils import timezone
    from listings.models import CarListing
    from bookings.models import Booking
    from finance.models import FinanceApplication
    from users.models import User
    
    print("All imports in analytics/views.py are successful.")
except ImportError as e:
    print(f"Import error: {e}")
    sys.exit(1)
except Exception as e:
    print(f"Unexpected error: {e}")
    sys.exit(1)
