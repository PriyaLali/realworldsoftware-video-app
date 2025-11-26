import os
from rest_framework import generics, permissions, response, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.http import HttpResponse
from .models import Video
from .serializers import VideoSerializer
from rest_framework.authtoken.models import Token

class VideoListView(generics.ListAPIView):
    queryset = Video.objects.all().order_by('-created_at')
    serializer_class = VideoSerializer
    permission_classes = [permissions.AllowAny]

class VideoDetailView(generics.RetrieveAPIView):
    queryset = Video.objects.all()
    serializer_class = VideoSerializer
    permission_classes = [permissions.AllowAny]

class VideoStreamView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        video = get_object_or_404(Video, pk=pk)
        filename = video.filename
        protected_path = f"/protected_media/{filename}"
        resp = HttpResponse()
        resp['X-Accel-Redirect'] = protected_path
        resp['Content-Type'] = 'video/mp4'
        resp['Content-Disposition'] = f'inline; filename=\"{os.path.basename(filename)}\"'
        return resp

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def obtain_token(request):
    username = request.data.get('username')
    password = request.data.get('password')
    from django.contrib.auth import authenticate
    user = authenticate(username=username, password=password)
    if user:
        token, _ = Token.objects.get_or_create(user=user)
        return response.Response({'token': token.key})
    return response.Response({'detail': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
