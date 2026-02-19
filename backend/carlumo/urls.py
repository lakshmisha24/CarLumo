"""
URL configuration for carlumo project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from users.urls import urlpatterns as users_urls
from listings.urls import urlpatterns as listings_urls
from bookings.urls import urlpatterns as bookings_urls
from finance.urls import urlpatterns as finance_urls
from health.urls import urlpatterns as health_urls
from analytics.urls import urlpatterns as analytics_urls
from notifications.urls import urlpatterns as notifications_urls
from chat.urls import urlpatterns as chat_urls

api_patterns = (
    listings_urls +
    bookings_urls +
    finance_urls +
    health_urls +
    analytics_urls +
    notifications_urls +
    chat_urls
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/', include((api_patterns, 'api'))),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
