from django.db import models

class Video(models.Model):
    title = models.CharField(max_length=255)
    filename = models.CharField(max_length=512, help_text="Filename inside /srv/videos")
    thumbnail = models.CharField(max_length=512, blank=True, null=True)
    description = models.TextField(blank=True)
    duration = models.IntegerField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

