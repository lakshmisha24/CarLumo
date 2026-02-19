from rest_framework import generics, permissions, status, views
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Q
from .models import Thread, Message
from .serializers import ThreadSerializer, MessageSerializer
from listings.models import CarListing

class ThreadListView(generics.ListAPIView):
    serializer_class = ThreadSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Thread.objects.filter(Q(buyer=user) | Q(seller=user)).order_by('-updated_at')

    pagination_class = None

class ThreadCreateView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        listing_slug = request.data.get('listing_slug')
        listing = get_object_or_404(CarListing, slug=listing_slug)
        
        if listing.seller == request.user:
            return Response({'error': 'Cannot chat with yourself'}, status=status.HTTP_400_BAD_REQUEST)

        thread, created = Thread.objects.get_or_create(
            listing=listing, 
            buyer=request.user,
            defaults={'seller': listing.seller}
        )
        return Response(ThreadSerializer(thread, context={'request': request}).data)

class MessageListCreateView(generics.ListCreateAPIView):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        thread = get_object_or_404(Thread, id=self.kwargs['thread_id'])
        if self.request.user not in [thread.buyer, thread.seller]:
            return Message.objects.none()
        return Message.objects.filter(thread=thread)

    pagination_class = None

    def perform_create(self, serializer):
        thread = get_object_or_404(Thread, id=self.kwargs['thread_id'])
        if self.request.user not in [thread.buyer, thread.seller]:
            raise permissions.PermissionDenied("Not a participant")
        
        serializer.save(sender=self.request.user, thread=thread)
        thread.save() # Update updated_at

    def list(self, request, *args, **kwargs):
        # Mark messages as read
        queryset = self.get_queryset()
        queryset.exclude(sender=request.user).update(is_read=True)
        return super().list(request, *args, **kwargs)
