from django.urls import path
from .views import HealthScoreDetailView

urlpatterns = [
    path('listings/<slug:slug>/health/', HealthScoreDetailView.as_view(), name='listing-health'),
]
