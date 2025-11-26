import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Clock,
  Eye,
  Star,
  Sparkles,
  TrendingUp,
} from "lucide-react";

/**
 * VideoPlayer - Integrated for RealWorldSoftware (uses relative URLs)
 *
 * Expects API items like:
 * {
 *   id: 1,
 *   title: "Sample Video 1",
 *   description: "Test video 1",
 *   filename: "videos/sample1.mp4",      // NOTE: model field 'filename'
 *   thumbnail: "thumbnails/sample1.jpg",// NOTE: model field 'thumbnail'
 *   duration: 180                        // integer seconds (optional)
 * }
 *
 * How URLs are built:
 * - Thumbnail -> /thumbnails/<thumbnail>  (if thumbnail already starts with '/', used as-is)
 * - Video stream -> /protected_media/<filename> (if filename already contains 'protected_media' or starts with '/', handled)
 *
 * API endpoint:
 * - Uses REACT_APP_API_URL if set (e.g. "/api"), else defaults to "/api"
 * - Final fetch: `${API_BASE}/videos/`
 *
 */

const VideoPlayer = () => {
  const videoRef = useRef(null);

  // Auth / UI states
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState("home"); // 'home' | 'player'
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  // Videos / selection
  const [videos, setVideos] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // API base (relative by default)
  const API_BASE =
    (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.replace(/\/$/, "")) ||
    "/api";

  useEffect(() => {
    fetchVideos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch videos list from /api/videos/
  const fetchVideos = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const url = `${API_BASE.replace(/\/$/, "")}/videos/`;
      const res = await fetch(url, { credentials: "same-origin" });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`${res.status} ${res.statusText} ${txt.slice(0, 200)}`);
      }
      const data = await res.json();
      setVideos(Array.isArray(data) ? data : []);
      if (Array.isArray(data) && data.length > 0) {
        // pick first featured if present else first
        const featuredIndex = data.findIndex((v) => v.featured);
        setCurrentIndex(featuredIndex >= 0 ? featuredIndex : 0);
      }
    } catch (err) {
      console.error("fetchVideos error:", err);
      setApiError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  // Build relative thumbnail URL
  const toThumbUrl = (item) => {
    if (!item) return "";
    const t = item.thumbnail || "";
    if (!t) return "";
    if (/^https?:\/\//.test(t)) return t;
    // if already begins with /thumbnails or /, use as-is
    if (t.startsWith("/")) return t;
    return `/thumbnails/${t.replace(/^\/+/, "")}`;
  };

  // Build relative protected media URL
  const toVideoUrl = (item) => {
    if (!item) return "";
    const f = item.filename || "";
    if (!f) return "";
    if (/^https?:\/\//.test(f)) return f;
    // If user provided full /protected_media/... or starts with /, return as is or prefix if needed
    if (f.includes("/protected_media")) {
      return f.startsWith("/") ? f : `/${f}`;
    }
    // Ensure prefix /protected_media/
    return `/protected_media/${f.replace(/^\/+/, "")}`;
  };

  // Play selected video
  const handleWatchVideo = (index) => {
    const idx = Math.max(0, Math.min(index, videos.length - 1));
    setCurrentIndex(idx);
    setCurrentPage("player");
    setTimeout(() => {
      try {
        if (videoRef.current) {
          videoRef.current.load();
          videoRef.current.play().catch(() => {});
          setIsPlaying(true);
        }
      } catch (e) {
        console.warn("play error", e);
      }
    }, 80);
  };

  // Controls
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const cur = videoRef.current.currentTime || 0;
    const dur = videoRef.current.duration || 0;
    setCurrentTime(cur);
    setDuration(dur || (videos[currentIndex] && videos[currentIndex].duration) || 0);
    setProgress(dur ? (cur / dur) * 100 : 0);
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    const dur = videoRef.current.duration || 0;
    setDuration(dur || (videos[currentIndex] && videos[currentIndex].duration) || 0);
  };

  const handleProgressClick = (e) => {
    if (!videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const dur = videoRef.current.duration || 0;
    videoRef.current.currentTime = pos * dur;
  };

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    const el = videoRef.current;
    if (el.requestFullscreen) el.requestFullscreen();
  };

  const formatTime = (s) => {
    // careful digit-by-digit arithmetic per guidance
    if (s === undefined || s === null || Number.isNaN(s)) return "0:00";
    const total = Math.floor(Number(s));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    const secStr = seconds.toString().padStart(2, "0");
    return `${minutes}:${secStr}`;
  };

  // Auto-play when entering player
  useEffect(() => {
    if (currentPage === "player" && videoRef.current) {
      videoRef.current.load();
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, currentIndex]);

  // Render: Login page
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl p-8 w-full max-w-md border border-white/20">
          <div className="text-center mb-6">
            <div className="inline-block bg-gradient-to-r from-purple-500 to-blue-500 p-3 rounded-2xl mb-3">
              <Play className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-1">VisionStream</h1>
            <p className="text-purple-200">Mini video library demo</p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              defaultValue="demo@visionstream.com"
              className="w-full px-4 py-3 rounded-xl bg-white/5 text-white"
            />
            <input
              type="password"
              defaultValue="demo123"
              className="w-full px-4 py-3 rounded-xl bg-white/5 text-white"
            />

            <div className="bg-purple-500/20 rounded-xl p-3 text-center text-sm text-purple-100">
              <strong>Demo credentials</strong>
              <div>Email: demo@visionstream.com</div>
              <div>Password: demo123</div>
            </div>

            <button
              onClick={() => {
                setIsLoggedIn(true);
                setCurrentPage("home");
              }}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-xl font-semibold"
            >
              Sign in
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render: Loading / error
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading videos...
      </div>
    );
  }
  if (apiError) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-400">
        API error: {apiError}
      </div>
    );
  }
  if (!videos || videos.length === 0) {
    return (
      <div className="min-h-screen bg-slate-900 text-white">
        <nav className="bg-black/20 p-4">
          <div className="max-w-6xl mx-auto flex justify-between items-center">
            <h1 className="text-xl font-bold">VisionStream</h1>
            <button
              onClick={() => setIsLoggedIn(false)}
              className="px-3 py-1 bg-white/10 rounded"
            >
              Logout
            </button>
          </div>
        </nav>

        <div className="max-w-6xl mx-auto p-8">
          <h2 className="text-2xl mb-4">No videos available</h2>
          <p className="text-slate-400">Add videos via Django admin at /admin/</p>
        </div>
      </div>
    );
  }

  // Home page
  if (currentPage === "home") {
    const featured = videos.find((v) => v.featured) || videos[0];

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white">
        <nav className="bg-black/30 p-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-purple-500 to-blue-500 p-2 rounded">
                <Play className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold">VisionStream</h1>
            </div>
            <div>
              <button
                onClick={() => setIsLoggedIn(false)}
                className="px-4 py-2 bg-white/10 rounded"
              >
                Logout
              </button>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-6 py-8">
          <div
            className="relative rounded-2xl overflow-hidden group cursor-pointer mb-8"
            onClick={() => handleWatchVideo(0)}
          >
            <img
              src={toThumbUrl(featured)}
              alt={featured.title}
              className="w-full h-96 object-cover rounded-2xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
            <div className="absolute bottom-6 left-6">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                <span className="text-yellow-300 uppercase text-sm">Featured</span>
              </div>
              <h2 className="text-4xl font-bold mt-2">{featured.title}</h2>
              <p className="text-purple-200 max-w-2xl mt-2">{featured.description}</p>
            </div>
          </div>

          <section className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <h3 className="text-2xl font-bold">Trending Now</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.slice(0, 3).map((v, i) => (
                <div
                  key={v.id}
                  onClick={() => handleWatchVideo(i)}
                  className="rounded-xl overflow-hidden group cursor-pointer bg-white/5 border border-white/10"
                >
                  <img src={toThumbUrl(v)} alt={v.title} className="w-full h-48 object-cover" />
                  <div className="p-4">
                    <h4 className="font-semibold">{v.title}</h4>
                    <p className="text-sm text-purple-300 mt-1 line-clamp-2">{v.description}</p>
                    <div className="flex items-center justify-between mt-3 text-xs text-purple-300">
                      <div className="flex items-center gap-2">
                        <Eye className="w-3 h-3" /> <span>{v.views || "—"} views</span>
                      </div>
                      <span className="bg-purple-500/20 px-2 py-1 rounded text-xs">{v.category || "—"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-2xl font-bold mb-4">Explore More</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.slice(3).map((v, idx) => (
                <div
                  key={v.id}
                  onClick={() => handleWatchVideo(idx + 3)}
                  className="rounded-xl overflow-hidden group cursor-pointer bg-white/5 border border-white/10"
                >
                  <img src={toThumbUrl(v)} alt={v.title} className="w-full h-48 object-cover" />
                  <div className="p-4">
                    <h4 className="font-semibold">{v.title}</h4>
                    <p className="text-sm text-purple-300 mt-1">{v.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // Player page
  const current = videos[currentIndex] || videos[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white">
      <nav className="bg-black/30 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-purple-500 to-blue-500 p-2 rounded">
              <Play className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold">VisionStream</h1>
          </div>
          <div>
            <button onClick={() => setCurrentPage("home")} className="px-4 py-2 bg-white/10 rounded mr-2">
              Home
            </button>
            <button onClick={() => setIsLoggedIn(false)} className="px-4 py-2 bg-white/10 rounded">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2">
            <div className="bg-black rounded-xl overflow-hidden relative">
              <video
                ref={videoRef}
                className="w-full aspect-video bg-black"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setIsPlaying(false)}
                controls={false}
              >
                <source src={toVideoUrl(current)} type="video/mp4" />
                Your browser does not support HTML5 video.
              </video>

              <div className="p-4 bg-gradient-to-t from-black/90 to-transparent absolute bottom-0 left-0 right-0">
                <div className="w-full h-1 bg-white/10 rounded mb-4 cursor-pointer" onClick={handleProgressClick}>
                  <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded" style={{ width: `${progress}%` }} />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button onClick={togglePlay} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>

                    <button onClick={toggleMute} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                      {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </button>

                    <div className="text-sm">
                      {formatTime(currentTime)} / {formatTime(duration || current.duration || 0)}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button onClick={toggleFullscreen} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                      <Maximize className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/10">
              <h2 className="text-2xl font-bold mb-2">{current.title}</h2>
              <p className="text-purple-200 mb-4">{current.description}</p>
              <div className="flex items-center gap-4 text-xs text-purple-300">
                <div className="flex items-center gap-1"><Eye className="w-4 h-4" /> {current.views || "—"} views</div>
                <div className="flex items-center gap-1"><Clock className="w-4 h-4" /> {current.duration || "—"}s</div>
                <div className="bg-purple-500/20 px-2 py-1 rounded text-xs">{current.category || "—"}</div>
              </div>
            </div>
          </div>

          <aside>
            <h3 className="text-xl font-bold mb-4">Up Next</h3>
            <div className="space-y-3">
              {videos.map((v, i) => (
                <div
                  key={v.id}
                  onClick={() => {
                    setCurrentIndex(i);
                    setCurrentPage("player");
                    setTimeout(() => {
                      if (videoRef.current) {
                        videoRef.current.load();
                        videoRef.current.play().catch(() => {});
                        setIsPlaying(true);
                      }
                    }, 80);
                  }}
                  className={`flex gap-3 p-3 rounded-xl cursor-pointer ${i === currentIndex ? "ring-2 ring-purple-500/50 border-purple-500" : "border border-white/10"}`}
                >
                  <img src={toThumbUrl(v)} alt={v.title} className="w-28 h-16 object-cover rounded" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm line-clamp-2">{v.title}</h4>
                    <p className="text-xs text-purple-300 mt-1">{v.views || "—"} views</p>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
