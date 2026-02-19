from django.urls import path
from .views import (
    ListingListCreateView,
    ListingDetailView,
    ListingImageView,
    ListingDocumentView,
    PublicListingList,
    PublicListingDetail,
    ListingSearchView,
    AdminListingListView,
    AdminListingApproveRejectView,
)

urlpatterns = [
    path('listings/', ListingListCreateView.as_view(), name='listing-list-create'),
    path('listings/search/', ListingSearchView.as_view(), name='listing-search'),
    path('listings/public/', PublicListingList.as_view(), name='listing-public-list'),
    path('listings/public/<slug:slug>/', PublicListingDetail.as_view(), name='listing-public-detail'),
    path('listings/<slug:slug>/', ListingDetailView.as_view(), name='listing-detail'),
    path('listings/<slug:slug>/images/', ListingImageView.as_view(), name='listing-images'),
    path('listings/<slug:slug>/documents/', ListingDocumentView.as_view(), name='listing-documents'),
    path('admin/listings/', AdminListingListView.as_view(), name='admin-listing-list'),
    path('admin/listings/<slug:slug>/approve/', AdminListingApproveRejectView.as_view(), name='admin-listing-approve'),
]
