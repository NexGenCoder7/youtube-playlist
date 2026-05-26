import { useState, useEffect } from "react";
import "./YouTubePlayer.css";

const API_KEY = "AIzaSyDAATdR1WrbpWL2Eh4iHgtMJ3CKl3n1TGk";
const PLAYLIST_ID = "PLu0W_9lII9agq5TrH9XLIKQvv0iaF2X3w";

export default function YouTubePlayer() {
  const [videos, setVideos] = useState([]);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllVideos = async () => {
      try {
        let allVideos = [];
        let nextPageToken = "";

        do {
          const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${PLAYLIST_ID}&key=${API_KEY}${nextPageToken ? `&pageToken=${nextPageToken}` : ""}`;
          const res = await fetch(url);
          const data = await res.json();

          const list = data.items
            .filter((item) => item.snippet.resourceId?.videoId)
            .map((item) => ({
              id: item.snippet.resourceId.videoId,
              title: item.snippet.title,
              channelTitle: item.snippet.videoOwnerChannelTitle || "CodeWithHarry",
              thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url,
            }));

          allVideos = [...allVideos, ...list];
          nextPageToken = data.nextPageToken || "";
        } while (nextPageToken);

        setVideos(allVideos);
        setCurrentVideo(allVideos[0]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllVideos();
  }, []);

  const filteredVideos = videos.filter((v) =>
    v.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="yp-loading">
        <div className="yp-spinner"></div>
        <p>Saari videos load ho rahi hain...</p>
      </div>
    );
  }

  return (
    <div className="yp-container">
      <div className="yp-header">
        <div className="yp-header-left">
          <div className="yp-logo">▶</div>
          <div>
            <h1 className="yp-title">Sigma Web Development Course</h1>
            <span className="yp-count">{videos.length} videos • CodeWithHarry</span>
          </div>
        </div>
      </div>

      <div className="yp-layout">
        <div className="yp-main">
          {currentVideo && (
            <>
              <div className="yp-player-wrapper">
                <iframe
                  key={currentVideo.id}
                  src={`https://www.youtube.com/embed/${currentVideo.id}?autoplay=1&rel=0`}
                  title={currentVideo.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="yp-iframe"
                />
              </div>
              <div className="yp-video-info">
                <h2 className="yp-video-title">{currentVideo.title}</h2>
                <div className="yp-video-meta">
                  <span className="yp-channel">{currentVideo.channelTitle}</span>
                  <span className="yp-dot">•</span>
                  <span className="yp-date">Sigma Web Dev Course</span>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="yp-sidebar">
          <div className="yp-sidebar-header">
            <h3>Playlist Videos</h3>
            <input
              type="text"
              placeholder="Video dhundho..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="yp-search"
            />
          </div>
          <div className="yp-video-list">
            {filteredVideos.length === 0 ? (
              <p className="yp-no-results">Koi video nahi mila</p>
            ) : (
              filteredVideos.map((video, index) => (
                <div
                  key={video.id}
                  className={`yp-video-item ${currentVideo?.id === video.id ? "yp-active" : ""}`}
                  onClick={() => setCurrentVideo(video)}
                >
                  <div className="yp-thumbnail-wrap">
                    <img src={video.thumbnail} alt={video.title} className="yp-thumbnail" />
                    {currentVideo?.id === video.id && (
                      <div className="yp-playing-badge">▶ Chal Raha Hai</div>
                    )}
                  </div>
                  <div className="yp-item-info">
                    <span className="yp-item-num">{index + 1}</span>
                    <div>
                      <p className="yp-item-title">{video.title}</p>
                      <p className="yp-item-channel">{video.channelTitle}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}