from django.urls import path
from .views import VideoListView, VideoDetailView, VideoStreamView, obtain_token

urlpatterns = [
    path('videos/', VideoListView.as_view(), name='video-list'),
    path('videos/<int:pk>/', VideoDetailView.as_view(), name='video-detail'),
    path('videos/<int:pk>/stream/', VideoStreamView.as_view(), name='video-stream'),
    path('auth/token/', obtain_token, name='token'),
]
