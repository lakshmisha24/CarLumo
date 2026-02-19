from rest_framework import generics, permissions
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from listings.models import CarListing
from .models import HealthScore
from .scoring import compute_health_score


def get_or_compute_health_score(listing):
    hs, _ = HealthScore.objects.get_or_create(
        listing=listing,
        defaults={'score': 0, 'grade': 'D', 'factors': {}, 'model_version': 'v1_rule_based'},
    )
    result = compute_health_score(listing)
    hs.score = result['score']
    hs.grade = result['grade']
    hs.factors = result['factors']
    hs.save(update_fields=['score', 'grade', 'factors', 'updated_at'])
    return hs


class HealthScoreDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug=None):
        listing = get_object_or_404(CarListing, slug=slug, status=CarListing.Status.APPROVED)
        hs = get_or_compute_health_score(listing)
        return Response({
            'listing_id': str(listing.id),
            'slug': listing.slug,
            'score': hs.score,
            'grade': hs.grade,
            'factors': hs.factors,
            'model_version': hs.model_version,
        })
