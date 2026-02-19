
import os
import django
import sys

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'carlumo.settings')
django.setup()

from django.contrib.auth import get_user_model
from listings.models import CarListing
from chat.models import Thread, Message
from rest_framework.test import APIRequestFactory, force_authenticate
from chat.views import ThreadCreateView, MessageListCreateView, ThreadListView

User = get_user_model()

def run_check():
    print("Checking Chat Functionality...")

    # Create users
    seller, _ = User.objects.get_or_create(username='test_seller', email='seller@example.com', role='SELLER', defaults={'password': 'password123'})
    buyer, _ = User.objects.get_or_create(username='test_buyer', email='buyer@example.com', role='BUYER', defaults={'password': 'password123'})

    # Create listing
    listing, _ = CarListing.objects.get_or_create(
        slug='test-listing-chat',
        defaults={
            'seller': seller,
            'title': 'Test Listing for Chat',
            'make': 'Test',
            'model': 'Model',
            'year': 2023,
            'price': 100000,
            'mileage_km': 1000,
            'fuel_type': 'PETROL',
            'transmission': 'MANUAL',
            'city': 'Test City',
            'status': CarListing.Status.APPROVED
        }
    )
    print(f"Listing created: {listing.slug}")

    factory = APIRequestFactory()

    # 1. Test Create Thread
    print("\n1. Testing Thread Creation...")
    view = ThreadCreateView.as_view()
    request = factory.post('/api/chat/start/', {'listing_slug': listing.slug}, format='json')
    force_authenticate(request, user=buyer)
    response = view(request)
    print(f"Create Thread Response: {response.status_code}")
    if response.status_code not in [200, 201]:
        print(response.data)
        return

    thread_id = response.data['id']
    print(f"Thread ID: {thread_id}")

    # 2. Test Get Threads
    print("\n2. Testing Get Threads...")
    view = ThreadListView.as_view()
    request = factory.get('/api/chat/threads/')
    force_authenticate(request, user=buyer)
    response = view(request)
    print(f"Get Threads Response: {response.status_code}")
    print(f"Threads count: {len(response.data)}")

    # 3. Test Send Message
    print("\n3. Testing Send Message...")
    view = MessageListCreateView.as_view()
    request = factory.post(f'/api/chat/threads/{thread_id}/messages/', {'content': 'Hello Seller!'}, format='json')
    force_authenticate(request, user=buyer)
    response = view(request, thread_id=thread_id)
    print(f"Send Message Response: {response.status_code}")
    if response.status_code != 201:
        print(response.data)

    # 4. Test Get Messages
    print("\n4. Testing Get Messages...")
    request = factory.get(f'/api/chat/threads/{thread_id}/messages/')
    force_authenticate(request, user=buyer)
    response = view(request, thread_id=thread_id)
    print(f"Get Messages Response: {response.status_code}")
    print(f"Messages count: {len(response.data)}")
    if len(response.data) > 0:
        print(f"Message content: {response.data[0]['content']}")

    # 5. Test Seller View
    print("\n5. Testing Seller View...")
    request = factory.get(f'/api/chat/threads/{thread_id}/messages/')
    force_authenticate(request, user=seller)
    response = view(request, thread_id=thread_id)
    print(f"Seller Get Messages Response: {response.status_code}")
    print(f"Seller Messages count: {len(response.data)}")

    # Cleanup
    # listing.delete()
    # seller.delete()
    # buyer.delete()

if __name__ == '__main__':
    run_check()
