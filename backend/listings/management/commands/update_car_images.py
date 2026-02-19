"""
Replace placeholder car images with real car photos using Unsplash URLs (Hotlinking).
This avoids downloading heavy images and speeds up the frontend by using the CDN.

Usage:
  python manage.py update_car_images             # Update all listings
"""
import random
from collections import defaultdict
from django.core.management.base import BaseCommand
from listings.models import CarListing, CarImage

# ── Curated real car image URLs from Unsplash (free, high-quality, stable) ────
CURATED_CAR_IMAGES = {
    "BMW": [
        "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1556189250-72ba954cfc2b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1523983388277-336a66bf9bcd?auto=format&fit=crop&w=800&q=80",
    ],
    "Mercedes-Benz": [
        "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1609521263047-f8f205293f24?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=800&q=80",
    ],
    "Audi": [
        "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1614162118014-26d87c1709e0?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1610768764270-790fbec18178?auto=format&fit=crop&w=800&q=80",
    ],
    "Toyota": [
        "https://images.unsplash.com/photo-1621993202323-eb4e608ee0b5?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1625231334168-12093d1b6cb4?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1632038229905-8f0b1b48d5e6?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1619682817481-e994891cd1f5?auto=format&fit=crop&w=800&q=80",
    ],
    "Honda": [
        "https://images.unsplash.com/photo-1609521263047-f8f205293f24?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1590510696098-07f919b3917c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1619405399517-d7fce0f13302?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1627454820516-dc767bcf3f5b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1617469767053-d3b523a0b982?auto=format&fit=crop&w=800&q=80",
    ],
    "Hyundai": [
        "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1622653902334-23c8f1e2c3d4?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1625231334168-12093d1b6cb4?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
    ],
    "Ford": [
        "https://images.unsplash.com/photo-1551830820-330a71b99659?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1612825173281-9a193378527e?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1494905998402-395d579af36f?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600712242805-5f78671b24da?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1581650107963-3e8c1f48241b?auto=format&fit=crop&w=800&q=80",
    ],
    "Volkswagen": [
        "https://images.unsplash.com/photo-1622653902334-23c8f1e2c3d4?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1580274455191-1c62238fa333?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80",
    ],
    "Jeep": [
        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1625231334168-12093d1b6cb4?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
    ],
    "Kia": [
        "https://images.unsplash.com/photo-1619405399517-d7fce0f13302?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1622653902334-23c8f1e2c3d4?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1625231334168-12093d1b6cb4?auto=format&fit=crop&w=800&q=80",
    ],
    "Nissan": [
        "https://images.unsplash.com/photo-1580274455191-1c62238fa333?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80",
    ],
    "Renault": [
        "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1580274455191-1c62238fa333?auto=format&fit=crop&w=800&q=80",
    ],
    "Skoda": [
        "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1580274455191-1c62238fa333?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1622653902334-23c8f1e2c3d4?auto=format&fit=crop&w=800&q=80",
    ],
    "Mahindra": [
        "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1625231334168-12093d1b6cb4?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1551830820-330a71b99659?auto=format&fit=crop&w=800&q=80",
    ],
    "Tata": [
        "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1619405399517-d7fce0f13302?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80",
    ],
    "Maruti Suzuki": [
        "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1580274455191-1c62238fa333?auto=format&fit=crop&w=800&q=80",
    ],
    "MG": [
        "https://images.unsplash.com/photo-1619405399517-d7fce0f13302?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1625231334168-12093d1b6cb4?auto=format&fit=crop&w=800&q=80",
    ],
}

GENERIC_CAR_IMAGES = [
    "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1525609004556-c46c6c5104b8?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1549317661-bd32c8ce0afe?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80",
]

class Command(BaseCommand):
    help = "Update all listings to use optimized Unsplash URLs (Hotlinked)"

    def handle(self, *args, **options):
        listings = CarListing.objects.all()
        total = listings.count()
        
        self.stdout.write(f"Updating {total} listings with optimized Unsplash URLs...")
        
        updated = 0
        for listing in listings:
            # Pick 3-5 images
            count = random.randint(3, 5)
            
            # Get URLs for this make, or generic
            pool = CURATED_CAR_IMAGES.get(listing.make, GENERIC_CAR_IMAGES)
            
            # Shuffle deterministically based on listing ID
            # We want different cars of same make to have different images but consistent across runs
            rng = random.Random(str(listing.id))
            selected_urls = rng.sample(pool, min(count, len(pool)))
            
            # If we need more and haven't exhausted generic, add some generic
            if len(selected_urls) < count:
                needed = count - len(selected_urls)
                generic_pool = [u for u in GENERIC_CAR_IMAGES if u not in selected_urls]
                if generic_pool:
                     selected_urls.extend(rng.sample(generic_pool, min(needed, len(generic_pool))))

            # Delete existing images
            listing.images.all().delete()
            
            # Create new CarImage objects with external_url
            for i, url in enumerate(selected_urls):
                CarImage.objects.create(
                    listing=listing,
                    external_url=url,
                    order=i
                )
            
            updated += 1
            if updated % 10 == 0:
                self.stdout.write(f"  {updated}/{total} updated...")

        self.stdout.write(self.style.SUCCESS(f"Successfully updated image URLs for {updated} listings."))
