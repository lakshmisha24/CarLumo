from django.contrib import admin
from .models import HealthScore


@admin.register(HealthScore)
class HealthScoreAdmin(admin.ModelAdmin):
    list_display = ('listing', 'score', 'grade', 'model_version', 'updated_at')
    list_filter = ('grade',)
