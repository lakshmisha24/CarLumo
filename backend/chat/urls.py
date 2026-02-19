from django.urls import path
from .views import ThreadListView, ThreadCreateView, MessageListCreateView

urlpatterns = [
    path('chat/threads/', ThreadListView.as_view(), name='thread-list'),
    path('chat/start/', ThreadCreateView.as_view(), name='thread-start'),
    path('chat/threads/<int:thread_id>/messages/', MessageListCreateView.as_view(), name='message-list-create'),
]
