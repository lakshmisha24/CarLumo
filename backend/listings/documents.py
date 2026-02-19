import os
import logging
from django_elasticsearch_dsl import Document, fields
from django_elasticsearch_dsl.registries import registry
from .models import CarListing

logger = logging.getLogger(__name__)


@registry.register_document
class CarListingDocument(Document):
    seller_id = fields.IntegerField(attr='seller_id')
    title = fields.TextField(attr='title')
    make = fields.KeywordField(attr='make')
    model = fields.KeywordField(attr='model')
    year = fields.IntegerField(attr='year')
    price = fields.FloatField(attr='price')
    mileage_km = fields.IntegerField(attr='mileage_km')
    fuel_type = fields.KeywordField(attr='fuel_type')
    transmission = fields.KeywordField(attr='transmission')
    city = fields.KeywordField(attr='city')
    status = fields.KeywordField(attr='status')
    health_score = fields.IntegerField()

    class Index:
        name = 'car_listings'
        settings = {'number_of_shards': 1, 'number_of_replicas': 0}

    class Django:
        model = CarListing
        fields = ['slug', 'created_at']
        ignore_signals = os.environ.get('SKIP_ES_INDEX') == '1'
        auto_refresh = True

    def prepare_health_score(self, instance):
        from health.scoring import compute_health_score
        result = compute_health_score(instance)
        return result['score']

    def update(self, thing, *args, **kwargs):
        """Override to gracefully handle Elasticsearch connection failures."""
        try:
            return super().update(thing, *args, **kwargs)
        except Exception as e:
            logger.warning(
                "Elasticsearch indexing failed (ES may be offline): %s. "
                "The listing was saved to the database successfully.",
                e,
            )
