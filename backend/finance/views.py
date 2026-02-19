from rest_framework import generics, permissions, status, views
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import FinanceApplication, Transaction
from .serializers import FinanceApplicationSerializer, TransactionSerializer
from listings.models import CarListing
import uuid

class FinanceApplicationListCreateView(generics.ListCreateAPIView):
    serializer_class = FinanceApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return FinanceApplication.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class FinanceApplicationDetailView(generics.RetrieveAPIView):
    serializer_class = FinanceApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return FinanceApplication.objects.filter(user=self.request.user)

class CreatePaymentView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        listing_slug = request.data.get('listing_slug')
        amount = request.data.get('amount')
        
        listing = get_object_or_404(CarListing, slug=listing_slug)
        
        # Mock creating an order with a Provider (e.g. Razorpay)
        order_id = f"order_{uuid.uuid4().hex[:10]}"
        
        transaction = Transaction.objects.create(
            user=request.user,
            listing=listing,
            amount=amount,
            provider_order_id=order_id,
            status=Transaction.Status.PENDING
        )
        
        return Response({
            'transaction_id': transaction.id,
            'amount': amount,
            'currency': 'INR',
            'order_id': order_id,
            'key': 'rzp_test_mock_key' 
        })

class VerifyPaymentView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        # In a real scenario, we verify the signature here
        transaction_id = request.data.get('transaction_id')
        payment_id = request.data.get('payment_id')
        
        transaction = get_object_or_404(Transaction, id=transaction_id, user=request.user)
        transaction.payment_id = payment_id
        transaction.status = Transaction.Status.SUCCESS
        transaction.save()
        
        return Response({'status': 'success'})
