import uuid
from django.db import models
from django.conf import settings
from django.utils.text import slugify


class CarListing(models.Model):
    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        APPROVED = 'APPROVED', 'Approved'
        REJECTED = 'REJECTED', 'Rejected'

    class FuelType(models.TextChoices):
        PETROL = 'PETROL', 'Petrol'
        DIESEL = 'DIESEL', 'Diesel'
        CNG = 'CNG', 'CNG'
        ELECTRIC = 'ELECTRIC', 'Electric'
        HYBRID = 'HYBRID', 'Hybrid'

    class Transmission(models.TextChoices):
        MANUAL = 'MANUAL', 'Manual'
        AUTOMATIC = 'AUTOMATIC', 'Automatic'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    seller = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='listings')
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=250, unique=True, blank=True)
    make = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    year = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=12, decimal_places=2)
    mileage_km = models.PositiveIntegerField(help_text='Odometer reading in km')
    fuel_type = models.CharField(max_length=20, choices=FuelType.choices)
    transmission = models.CharField(max_length=20, choices=Transmission.choices)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)
    number_of_owners = models.PositiveSmallIntegerField(default=1)
    accident_history = models.BooleanField(default=False)
    service_history = models.BooleanField(default=False)
    document_verified = models.BooleanField(default=False)
    odometer_verified = models.BooleanField(default=False)
    structural_damage = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            base = f"{self.make}-{self.model}-{self.year}-{self.id}"
            self.slug = slugify(base)[:250]
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} ({self.year})"


class CarImage(models.Model):
    listing = models.ForeignKey(CarListing, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='listings/%Y/%m/', blank=True, null=True)
    external_url = models.URLField(max_length=500, blank=True, help_text="Direct URL to image (e.g. Unsplash) for faster loading")
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', 'created_at']

    def __str__(self):
        return f"Image for {self.listing.title}"


class CarDocument(models.Model):
    listing = models.ForeignKey(CarListing, on_delete=models.CASCADE, related_name='documents')
    name = models.CharField(max_length=200)
    file = models.FileField(upload_to='listings/documents/%Y/%m/')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.listing.title}"


