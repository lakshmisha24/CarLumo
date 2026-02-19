from django.contrib import admin
from .models import FinanceApplication, FinanceOffer


class FinanceOfferInline(admin.TabularInline):
    model = FinanceOffer
    extra = 0


@admin.register(FinanceApplication)
class FinanceApplicationAdmin(admin.ModelAdmin):
    list_display = ('user', 'listing', 'loan_amount', 'tenure_months', 'status', 'created_at')
    list_filter = ('status',)
    inlines = [FinanceOfferInline]


@admin.register(FinanceOffer)
class FinanceOfferAdmin(admin.ModelAdmin):
    list_display = ('application', 'bank_name', 'interest_rate', 'emi_amount', 'tenure_months')
