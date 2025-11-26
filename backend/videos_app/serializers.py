from rest_framework import serializers
from .models import Video

class VideoSerializer(serializers.ModelSerializer):
    stream_url = serializers.SerializerMethodField()
    thumbnail_url = serializers.SerializerMethodField()

    class Meta:
        model = Video
        fields = ['id','title','description','duration','stream_url','thumbnail_url','filename']

    def get_stream_url(self, obj):
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(f"/api/videos/{obj.id}/stream/")
        return f"/api/videos/{obj.id}/stream/"

    def get_thumbnail_url(self, obj):
        request = self.context.get('request')
        if obj.thumbnail:
            if request:
                return request.build_absolute_uri(f"/thumbnails/{obj.thumbnail}")
            return f"/thumbnails/{obj.thumbnail}"
        return None
