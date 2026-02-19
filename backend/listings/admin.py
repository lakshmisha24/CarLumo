from django.contrib import admin
from .models import CarListing, CarImage, CarDocument


class CarImageInline(admin.TabularInline):
    model = CarImage
    extra = 0


class CarDocumentInline(admin.TabularInline):
    model = CarDocument
    extra = 0


@admin.action(description="Approve selected listings")
def approve_listings(modeladmin, request, queryset):
    queryset.update(status=CarListing.Status.APPROVED)


@admin.action(description="Reject selected listings")
def reject_listings(modeladmin, request, queryset):
    queryset.update(status=CarListing.Status.REJECTED)


@admin.register(CarListing)
class CarListingAdmin(admin.ModelAdmin):
    list_display = ('title', 'seller', 'year', 'price', 'city', 'status', 'created_at')
    list_filter = ('status', 'fuel_type', 'transmission', 'year')
    search_fields = ('title', 'make', 'model', 'city')
    list_editable = ('status',)
    inlines = [CarImageInline, CarDocumentInline]
    readonly_fields = ('id', 'slug', 'created_at', 'updated_at')
    actions = [approve_listings, reject_listings]


@admin.register(CarImage)
class CarImageAdmin(admin.ModelAdmin):
    list_display = ('listing', 'order')


@admin.register(CarDocument)
class CarDocumentAdmin(admin.ModelAdmin):
    list_display = ('name', 'listing')
