from django.db import models


class HealthScore(models.Model):
    listing = models.OneToOneField('listings.CarListing', on_delete=models.CASCADE, related_name='health_score')
    score = models.PositiveSmallIntegerField(help_text='0-100')
    grade = models.CharField(max_length=2, help_text='A, B, C, D')
    factors = models.JSONField(default=dict, help_text='Breakdown of score factors')
    model_version = models.CharField(max_length=50, default='v1_rule_based')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-score']

    def __str__(self):
        return f"{self.listing.title} - {self.score} ({self.grade})"
