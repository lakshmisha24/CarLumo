from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.core.paginator import Paginator
from django.db.models import Q as DQ
from .models import CarListing, CarImage, CarDocument
from .documents import CarListingDocument
from .serializers import (
    CarListingListSerializer, CarListingDetailSerializer, CarListingCreateUpdateSerializer,
    CarImageSerializer, CarDocumentSerializer
)


class IsSellerOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role == 'SELLER'

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.seller == request.user


class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (request.user.role == 'ADMIN' or request.user.is_staff)


class ListingListCreateView(generics.ListCreateAPIView):
    queryset = CarListing.objects.all()
    permission_classes = [IsSellerOrReadOnly]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CarListingCreateUpdateSerializer
        return CarListingListSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.user.is_authenticated and self.request.user.role == 'SELLER' and not self.request.user.is_staff:
            return qs.filter(seller=self.request.user)
        return qs.filter(status=CarListing.Status.APPROVED)

    def perform_create(self, serializer):
        serializer.save(seller=self.request.user)


class ListingDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsSellerOrReadOnly]
    lookup_field = 'slug'
    lookup_url_kwarg = 'slug'

    def get_queryset(self):
        qs = CarListing.objects.all()
        if self.request.user.is_authenticated:
            if self.request.user.role == 'SELLER' and not self.request.user.is_staff:
                return qs.filter(seller=self.request.user)
            if self.request.user.role == 'ADMIN' or self.request.user.is_staff:
                return qs
        return qs.filter(status=CarListing.Status.APPROVED)

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return CarListingCreateUpdateSerializer
        return CarListingDetailSerializer


class ListingImageView(generics.ListCreateAPIView):
    serializer_class = CarImageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CarImage.objects.filter(listing__slug=self.kwargs['slug'], listing__seller=self.request.user)

    def get_listing(self):
        return get_object_or_404(CarListing, slug=self.kwargs['slug'], seller=self.request.user)

    def perform_create(self, serializer):
        serializer.save(listing=self.get_listing())

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['listing'] = self.get_listing()
        return context


class ListingDocumentView(generics.ListCreateAPIView):
    serializer_class = CarDocumentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CarDocument.objects.filter(listing__slug=self.kwargs['slug'], listing__seller=self.request.user)

    def get_listing(self):
        return get_object_or_404(CarListing, slug=self.kwargs['slug'], seller=self.request.user)

    def perform_create(self, serializer):
        serializer.save(listing=self.get_listing())


class PublicListingList(generics.ListAPIView):
    """Public list of approved listings (for anonymous and buyers)."""
    serializer_class = CarListingListSerializer
    permission_classes = [permissions.AllowAny]
    queryset = CarListing.objects.filter(status=CarListing.Status.APPROVED).order_by('-created_at')


class PublicListingDetail(generics.RetrieveAPIView):
    """Public detail of a single approved listing by slug."""
    serializer_class = CarListingDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'
    lookup_url_kwarg = 'slug'
    queryset = CarListing.objects.filter(status=CarListing.Status.APPROVED)


class ListingSearchView(APIView):
    """Search listings via Elasticsearch with filters (public: approved only)."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        q = request.query_params.get('q', '').strip()
        min_price = request.query_params.get('min_price')
        max_price = request.query_params.get('max_price')
        min_year = request.query_params.get('min_year')
        max_year = request.query_params.get('max_year')
        min_mileage = request.query_params.get('min_mileage')
        max_mileage = request.query_params.get('max_mileage')
        fuel_type = request.query_params.get('fuel_type')
        transmission = request.query_params.get('transmission')
        city = request.query_params.get('city')
        min_health = request.query_params.get('min_health')
        max_health = request.query_params.get('max_health')
        page = int(request.query_params.get('page', 1))
        page_size = int(request.query_params.get('page_size', 20))
        sort = request.query_params.get('sort', '-created_at')

        search = CarListingDocument.search().filter('term', status=CarListing.Status.APPROVED)

        if q:
            search = search.query(
                'multi_match',
                query=q,
                fields=['title', 'make^2', 'model^2', 'city'],
                fuzziness='AUTO',
            )
        if min_price is not None:
            try:
                search = search.filter('range', price={'gte': float(min_price)})
            except (TypeError, ValueError):
                pass
        if max_price is not None:
            try:
                search = search.filter('range', price={'lte': float(max_price)})
            except (TypeError, ValueError):
                pass
        if min_year is not None:
            try:
                search = search.filter('range', year={'gte': int(min_year)})
            except (TypeError, ValueError):
                pass
        if max_year is not None:
            try:
                search = search.filter('range', year={'lte': int(max_year)})
            except (TypeError, ValueError):
                pass
        if min_mileage is not None:
            try:
                search = search.filter('range', mileage_km={'gte': int(min_mileage)})
            except (TypeError, ValueError):
                pass
        if max_mileage is not None:
            try:
                search = search.filter('range', mileage_km={'lte': int(max_mileage)})
            except (TypeError, ValueError):
                pass
        if fuel_type:
            search = search.filter('term', fuel_type=fuel_type)
        if transmission:
            search = search.filter('term', transmission=transmission)
        if city:
            search = search.filter('term', city=city)
        if min_health is not None:
            try:
                search = search.filter('range', health_score={'gte': int(min_health)})
            except (TypeError, ValueError):
                pass
        if max_health is not None:
            try:
                search = search.filter('range', health_score={'lte': int(max_health)})
            except (TypeError, ValueError):
                pass

        sort_map = {
            'price': 'price',
            '-price': '-price',
            'year': '-year',
            '-year': 'year',
            'mileage_km': 'mileage_km',
            '-mileage_km': '-mileage_km',
            'created_at': 'created_at',
            '-created_at': '-created_at',
            'health_score': 'health_score',
            '-health_score': '-health_score',
        }
        search = search.sort(sort_map.get(sort, '-created_at'))

        start = (page - 1) * page_size
        search = search[start : start + page_size]

        try:
            response = search.execute()
        except Exception:
            # Fallback to DB if ES unavailable
            queryset = CarListing.objects.filter(status=CarListing.Status.APPROVED).order_by('-created_at')
            if q:
                queryset = queryset.filter(
                    DQ(title__icontains=q) | DQ(make__icontains=q) | DQ(model__icontains=q) | DQ(city__icontains=q)
                )
            if min_price:
                try:
                    queryset = queryset.filter(price__gte=float(min_price))
                except (TypeError, ValueError):
                    pass
            if max_price:
                try:
                    queryset = queryset.filter(price__lte=float(max_price))
                except (TypeError, ValueError):
                    pass
            if min_year:
                try:
                    queryset = queryset.filter(year__gte=int(min_year))
                except (TypeError, ValueError):
                    pass
            if max_year:
                try:
                    queryset = queryset.filter(year__lte=int(max_year))
                except (TypeError, ValueError):
                    pass
            if fuel_type:
                queryset = queryset.filter(fuel_type=fuel_type)
            if transmission:
                queryset = queryset.filter(transmission=transmission)
            if city:
                queryset = queryset.filter(city__iexact=city)
            if min_mileage:
                try:
                    queryset = queryset.filter(mileage_km__gte=int(min_mileage))
                except (TypeError, ValueError):
                    pass
            if max_mileage:
                try:
                    queryset = queryset.filter(mileage_km__lte=int(max_mileage))
                except (TypeError, ValueError):
                    pass

            # Apply sorting
            sort_map_db = {
                'price': 'price',
                '-price': '-price',
                'year': 'year', # Year is ascending
                '-year': '-year',
                'mileage_km': 'mileage_km',
                '-mileage_km': '-mileage_km',
                'created_at': 'created_at',
                '-created_at': '-created_at',
                # health_score is not a DB field, so we fallback to default sort or ignore it
            }
            db_sort = sort_map_db.get(sort)
            if db_sort:
                queryset = queryset.order_by(db_sort)
            
            paginator = Paginator(queryset, page_size)
            page_obj = paginator.get_page(page)
            serializer = CarListingListSerializer(page_obj.object_list, many=True, context={'request': request})
            return Response({
                'count': paginator.count,
                'results': serializer.data,
                'page': page,
                'page_size': page_size,
            })
        try:
            pks = [str(hit.meta.id) for hit in response.hits]
        except Exception:
            pks = []
        # Preserve order from ES; fetch from DB
        order = {pk: i for i, pk in enumerate(pks)}
        listings = list(CarListing.objects.filter(pk__in=pks))
        listings.sort(key=lambda x: order.get(str(x.pk), 999))
        serializer = CarListingListSerializer(listings, many=True, context={'request': request})
        return Response({
            'count': response.hits.total.value if hasattr(response.hits.total, 'value') else response.hits.total,
            'results': serializer.data,
            'page': page,
            'page_size': page_size,
        })


class AdminListingListView(generics.ListAPIView):
    """Admin: list all listings with optional status filter."""
    permission_classes = [IsAdminUser]
    serializer_class = CarListingListSerializer
    queryset = CarListing.objects.all().order_by('-created_at')

    def get_queryset(self):
        qs = super().get_queryset()
        status = self.request.query_params.get('status')
        if status in dict(CarListing.Status.choices):
            qs = qs.filter(status=status)
        return qs


class AdminListingApproveRejectView(APIView):
    """Admin: approve or reject a listing."""
    permission_classes = [IsAdminUser]

    def patch(self, request, slug):
        listing = get_object_or_404(CarListing, slug=slug)
        new_status = request.data.get('status')
        if new_status not in (CarListing.Status.APPROVED, CarListing.Status.REJECTED):
            return Response({'error': 'status must be APPROVED or REJECTED'}, status=status.HTTP_400_BAD_REQUEST)
        listing.status = new_status
        listing.save(update_fields=['status', 'updated_at'])
        serializer = CarListingListSerializer(listing, context={'request': request})
        return Response(serializer.data)




