from django.urls import path
from .views import (
    FinanceApplicationListCreateView, 
    FinanceApplicationDetailView,
    CreatePaymentView,
    VerifyPaymentView
)

urlpatterns = [
    path('finance/apply/', FinanceApplicationListCreateView.as_view(), name='finance-apply'),
    path('finance/applications/', FinanceApplicationListCreateView.as_view(), name='finance-list'),
    path('finance/applications/<int:pk>/', FinanceApplicationDetailView.as_view(), name='finance-detail'),
    path('finance/create-payment/', CreatePaymentView.as_view(), name='create-payment'),
    path('finance/verify-payment/', VerifyPaymentView.as_view(), name='verify-payment'),
]
