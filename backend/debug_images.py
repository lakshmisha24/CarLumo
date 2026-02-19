
import os
import django
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'carlumo.settings')
django.setup()

from listings.models import CarListing, CarImage

print("Checking Car Images...")
listings = CarListing.objects.all()[:5]

for listing in listings:
    print(f"Listing: {listing.title} (ID: {listing.id})")
    images = listing.images.all()
    if not images:
        print("  No images found.")
        continue
    
    for img in images:
        print(f"  Image ID: {img.id}")
        if img.external_url:
            print(f"    External URL: {img.external_url}")
        else:
            print("    No External URL")
            
        if img.image:
            try:
                print(f"    Image Field: {img.image}")
                print(f"    Image URL: {img.image.url}")
                print(f"    Image Path: {img.image.path}")
                if os.path.exists(img.image.path):
                    print("    File exists on disk.")
                else:
                    print("    FILE MISSING FROM DISK!")
            except Exception as e:
                print(f"    Error accessing image field: {e}")
        else:
            print("    No Image File")
            
print("Done.")
