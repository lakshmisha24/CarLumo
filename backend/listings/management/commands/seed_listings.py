"""
Seed car listings with realistic data and Unsplash images (Hotlinked).
Usage: python manage.py seed_listings [--count=50]
"""
import ssl
import random
from decimal import Decimal
from django.core.management.base import BaseCommand
from users.models import User, Profile, SellerVerification
from listings.models import CarListing, CarImage

# Indian car market data
CAR_CATALOG = {
    "Maruti Suzuki": ["Swift", "Dzire", "Baleno", "Ertiga", "Brezza", "Wagon R", "Alto", "Celerio", "Eeco", "Ciaz"],
    "Hyundai": ["i20", "i10", "Creta", "Venue", "Verna", "Santro", "Grand i10", "Aura", "Tucson", "Alcazar"],
    "Honda": ["City", "Amaze", "Elevate", "Jazz", "WR-V"],
    "Tata": ["Nexon", "Punch", "Harrier", "Safari", "Tiago", "Tigor", "Altroz"],
    "Mahindra": ["XUV700", "XUV300", "Scorpio", "Thar", "Bolero"],
    "Kia": ["Seltos", "Sonet", "Carens", "EV6"],
    "Toyota": ["Innova", "Fortuner", "Glanza", "Urban Cruiser", "Hilux"],
    "MG": ["Hector", "Gloster", "ZS EV", "Astor"],
    "Renault": ["Duster", "Kwid", "Triber", "Kiger"],
    "Volkswagen": ["Polo", "Virtus", "Taigun", "Tiguan"],
    "Skoda": ["Kushaq", "Slavia", "Octavia"],
    "BMW": ["3 Series", "5 Series", "X1", "X3"],
    "Mercedes-Benz": ["C-Class", "E-Class", "GLA", "GLC"],
}

CITIES = [
    ("Mumbai", "Maharashtra"), ("Delhi", "Delhi"), ("Bangalore", "Karnataka"),
    ("Hyderabad", "Telangana"), ("Chennai", "Tamil Nadu"), ("Kolkata", "West Bengal"),
    ("Pune", "Maharashtra"), ("Ahmedabad", "Gujarat"), ("Jaipur", "Rajasthan"),
    ("Lucknow", "Uttar Pradesh"), ("Chandigarh", "Chandigarh"), ("Kochi", "Kerala")
]

FUEL_TYPES = ["PETROL", "DIESEL", "CNG", "PETROL", "DIESEL", "PETROL", "HYBRID", "ELECTRIC"]
TRANSMISSIONS = ["MANUAL", "MANUAL", "MANUAL", "AUTOMATIC", "AUTOMATIC"]

DESCRIPTIONS = [
    "Well maintained, single owner. Full service history available. No accidents. Perfect condition.",
    "Low mileage, garage kept. All documents verified. Ready to drive.",
    "Executive use only. Regularly serviced at authorized center. Clean interior.",
    "First owner. No major repairs. All original parts. Genuine sale.",
    "Barely used, like new. Complete service records. No dents or scratches.",
    "Family car, well cared for. Insurance and RC up to date. Negotiable.",
    "Accident free. All papers clear. Reasonable price for quick sale.",
    "Showroom condition. Premium variant with all features. Serious buyers only.",
]

# Unsplash Image Collection URLs (Hotlinked with optimization params)
UNSPLASH_PHOTOS = [
    "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80", # White hatchback
    "https://images.unsplash.com/photo-1583121274602-3e2820c698d9?auto=format&fit=crop&w=800&q=80", # Red sedan
    "https://images.unsplash.com/photo-1552519507-da8b122703a9?auto=format&fit=crop&w=800&q=80", # Black sedan
    "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80", # Silver SUV
    "https://images.unsplash.com/photo-1542362567-b5651a79119c?auto=format&fit=crop&w=800&q=80", # Grey sedan
    "https://images.unsplash.com/photo-1503376763036-066120622c74?auto=format&fit=crop&w=800&q=80", # Luxury
    "https://images.unsplash.com/photo-1519641474869-3f7e3c513d28?auto=format&fit=crop&w=800&q=80", # Offroad
    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=800&q=80", # Mini
    "https://images.unsplash.com/photo-1541443131876-44b03de101c5?auto=format&fit=crop&w=800&q=80", # Blue sedan
    "https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&w=800&q=80", # Luxury interior
    "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=80", # Mercedes
    "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=800&q=80", # Mini Cooper
    "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80", # Red coupe
    "https://images.unsplash.com/photo-1553440683-1b94358054ba?auto=format&fit=crop&w=800&q=80", # SUV Interior
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80", # Grey fast car
]

def get_or_create_seller_users(count=10):
    users = []
    for i in range(count):
        email = f"seller{i + 1}@carlumo.in"
        user, created = User.objects.get_or_create(
            email=email,
            defaults={"username": f"seller{i + 1}", "role": User.Role.SELLER, "is_active": True},
        )
        if created:
            user.set_password("seller123")
            user.save()
            Profile.objects.get_or_create(user=user)
            SellerVerification.objects.get_or_create(user=user)
        users.append(user)
    return users

def get_or_create_buyer_user():
    email = "buyer@carlumo.in"
    user, created = User.objects.get_or_create(
        email=email,
        defaults={"username": "buyer1", "role": User.Role.BUYER, "is_active": True},
    )
    if created:
        user.set_password("buyer123")
        user.save()
        Profile.objects.get_or_create(user=user)
    return user

def generate_listing(seller, index):
    make = random.choice(list(CAR_CATALOG.keys()))
    model = random.choice(CAR_CATALOG[make])
    year = random.randint(2016, 2024)
    city, state = random.choice(CITIES)
    fuel = random.choice(FUEL_TYPES)
    trans = random.choice(TRANSMISSIONS)
    
    base_lakh = random.randint(4, 30)
    price_lakh = base_lakh + (2025 - year) * 0.5
    price = max(2.0, min(50.0, float(price_lakh))) * 100000
    
    years_old = 2025 - year
    mileage = random.randint(5000 + years_old * 5000, 15000 + years_old * 15000)
    
    title = f"{make} {model} {year} {fuel}"
    return CarListing(
        seller=seller,
        title=title,
        make=make,
        model=model,
        year=year,
        price=Decimal(f"{price:.2f}"),
        mileage_km=mileage,
        fuel_type=fuel,
        transmission=trans,
        city=city,
        state=state,
        description=random.choice(DESCRIPTIONS),
        number_of_owners=random.randint(1, 2),
        accident_history=random.random() < 0.1,
        service_history=random.random() < 0.8,
        document_verified=random.random() < 0.9,
        odometer_verified=random.random() < 0.9,
        structural_damage=False,
        status=CarListing.Status.APPROVED,
    )

class Command(BaseCommand):
    help = "Seed approved car listings with REAL Unsplash images (Hotlinked)"

    def add_arguments(self, parser):
        parser.add_argument("--count", type=int, default=20, help="Number of listings to create")
        parser.add_argument("--clear", action="store_true", help="Clear existing listings before seeding")

    def handle(self, *args, **options):
        count = options["count"]
        if options.get("clear"):
            CarListing.objects.all().delete()
            self.stdout.write(self.style.WARNING("Cleared existing listings."))

        sellers = get_or_create_seller_users(count=5)
        get_or_create_buyer_user()
        
        self.stdout.write(f"Creating {count} listings with hotlinked images...")

        created = 0
        for i in range(count):
            seller = random.choice(sellers)
            listing = generate_listing(seller, i)
            listing.save()

            # Assign 3-5 images per listing
            num_images = random.randint(3, 5)
            # Shuffle deterministically based on listing ID
            rng = random.Random(str(listing.id))
            selected_urls = rng.sample(UNSPLASH_PHOTOS, min(num_images, len(UNSPLASH_PHOTOS)))
            
            for idx, url in enumerate(selected_urls):
                CarImage.objects.create(
                    listing=listing,
                    external_url=url,
                    order=idx
                )
                
            created += 1
            if created % 10 == 0:
                 self.stdout.write(f"  Created {created}/{count}...")

        self.stdout.write(self.style.SUCCESS(f"\nSuccessfully created {created} listings with images."))
