# RealWorldSoftware — VisionStream (Mini Video Library)

This repository contains a small demo video library application composed of a Django REST backend, a React frontend, and an Nginx proxy for serving the frontend and protected video content. The project is containerized with Docker Compose for easy local development.

## Quick start

- Start everything via docker-compose:

```
docker-compose up --build
```

- Frontend: http://localhost
- Backend API (served by nginx): http://localhost/api/

## API Documentation (brief)

Base path: /api/

1) GET /api/videos/
   - Description: List all videos
   - Request: GET http://localhost/api/videos/
   - Response (200): Array of video objects

Example:

```json
[
  {
    "id": 1,
    "title": "Sample Video",
    "description": "A short demo clip",
    "duration": 180,
    "stream_url": "http://localhost/api/videos/1/stream/",
    "thumbnail_url": "http://localhost/thumbnails/sample.jpg",
    "filename": "videos/sample.mp4"
  }
]
```

2) GET /api/videos/<id>/
   - Description: Retrieve video metadata
   - Request: GET http://localhost/api/videos/1/
   - Response (200): single video object (same shape as above)

3) GET /api/videos/<id>/stream/
   - Description: Initiates protected streaming for a video.
   - Behavior: Returns an HTTP response with internal redirect header (X-Accel-Redirect) pointing to /protected_media/<filename>. Nginx is configured to serve the actual file from the shared volume (/srv/videos).
   - Request: GET http://localhost/api/videos/1/stream/
   - Response: 200 with headers: X-Accel-Redirect -> /protected_media/videos/sample.mp4

4) POST /api/auth/token/
   - Description: Exchange username + password for an auth token (uses Django's Token auth behavior in this project).
   - Request body: { "username": "<user>", "password": "<pass>" }
   - Response (200): { "token": "<token_string>" }

Notes:
- Endpoints are implemented in `backend/videos_app/views.py` and registered at `api/` path in `backend/videoproject/urls.py`.
- The public views currently use AllowAny permission — the auth/token endpoint is provided but frontend demo uses a simple “Sign in” toggle for the demo experience.

## Architecture overview

- Backend (Django REST): Implements video metadata + streaming endpoint, Django admin for uploading data and creating video entries (`backend/`). Core app: `videos_app` with models/serializers/views.
- Frontend (React): Single-page app in `frontend/` (React app) — uses `REACT_APP_API_URL` to hit the API and plays videos via an HTML5 <video> element. `frontend/src/VideoPlayer.js` builds the stream URL and thumbnail URLs.
- Nginx: Acts as a reverse proxy for the frontend and backend and serves static video and thumbnail files from mounted volumes.
- Database: MySQL (docker-compose service `db`) storing Video model data.
- Storage: Host-mounted `videos/` and `thumbnails/` directories are exposed to the Nginx container to serve media files directly.

## Container communication (how services interact)

- docker-compose creates four main services: `db`, `backend`, `frontend`, and `nginx`.
- The React frontend makes API calls to /api/ (nginx proxies /api/ to the Django backend at backend:8100).
- Backend fetches video metadata from MySQL (service `db`).
- To stream a file the backend returns an X-Accel-Redirect header pointing at /protected_media/<filename>. Nginx handles the internal redirect and serves the file from the mounted `/srv/videos` path (the `videos/` directory on the host).
- Thumbnails are served directly by Nginx from the mounted `/srv/thumbnails` path.

High-level flow when a user plays a video:
1. Frontend requests /api/videos/ and gets metadata including `stream_url`.
2. User hits the `stream_url` (GET /api/videos/<id>/stream/).
3. Backend returns an X-Accel-Redirect to `/protected_media/<filename>`.
4. Browser requests `/protected_media/<filename>` and Nginx serves the file from the `videos/` volume.

## Assumptions

- The demo uses token auth APIs but most views allow anonymous access for simplicity.
- Video files and thumbnails exist on the host in the `videos/` and `thumbnails/` directories and are mounted read-only into Nginx.
- Nginx handles protected content using internal redirects (X-Accel-Redirect).
- This is a demo / example app, not hardened for production use. No rate limiting, streaming authentication, or byte-range access control is implemented beyond the basic X-Accel-Redirect pattern.

## Improvements / Future work

- Add proper auth flows (JWT or cookies + secure sessions) and protect streaming endpoints (e.g., signed URLs, per-user streaming tokens, time-limited URLs).
- Implement byte-range / partial content handling for better streaming resume and seeking (Nginx supports this, but additional headers and tests are needed).
- Move media storage to object storage (S3-compatible) with pre-signed streaming URLs for scalability.
- Add pagination and filtering to the /api/videos/ endpoint, and richer metadata (categories, tags, published state).
- Add automated tests and a lightweight CI workflow.
- Add HTTPS configuration and production-ready Nginx/Docker security settings (non-root containers, smaller images, secrets management).

## Where to look in the repository

- Backend: `backend/` (views in `backend/videos_app/views.py`, models in `backend/videos_app/models.py`, serializers in `backend/videos_app/serializers.py`)
- Frontend: `frontend/` (main UI and components under `frontend/src/` — `VideoPlayer.js` uses the /api/ endpoints)
- Compose: `docker-compose.yml` and `nginx/nginx.conf`

---
If you'd like, I can expand the README with installation steps for a non-Docker (native) dev environment, add real sample curl commands, or include diagrams for the flow. Which would you prefer next? 
