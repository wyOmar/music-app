import { useState, useEffect } from "react";
import "./PlaylistView.css";

export default function PlaylistView({
  playlistId,
  allTracks,
  getPlaylist,
  onRemoveTrack,
  currentTrack,
  isPlaying,
  onToggle,
  isFavorite,
  onToggleFavorite,
}) {
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getPlaylist(playlistId).then((data) => {
      setPlaylist(data);
      setLoading(false);
    });
  }, [playlistId, getPlaylist]);

  if (loading) {
    return (
      <div className="playlist-loading">
        <div className="loading-spinner"></div>
        <p>Loading playlist...</p>
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="playlist-not-found">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p>Playlist not found</p>
      </div>
    );
  }

  const playlistTrackIds = (playlist.tracks || []).map((t) => t.trackId);
  const tracks = playlistTrackIds
    .map((id) => allTracks.find((t) => t.id === id))
    .filter(Boolean);

  return (
    <div className="playlist-view">
      {/* Playlist Header */}
      <div className="playlist-header">
        <div className="playlist-cover-grid">
          {tracks.slice(0, 4).map((track, i) => (
            <img
              key={track.id}
              src={track.coverUrl}
              alt=""
              className="grid-cover"
              style={{ gridArea: `a${i + 1}` }}
            />
          ))}
          {tracks.length === 0 && (
            <div className="empty-cover">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 18V5l12-2v13"/>
                <circle cx="6" cy="18" r="3"/>
                <circle cx="18" cy="16" r="3"/>
              </svg>
            </div>
          )}
        </div>
        <div className="playlist-info">
          <span className="playlist-label">Playlist</span>
          <h1 className="playlist-name">{playlist.name}</h1>
          <span className="playlist-meta">
            {tracks.length} track{tracks.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Playlist Tracks */}
      <div className="playlist-tracks">
        {tracks.length === 0 ? (
          <div className="playlist-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 18V5l12-2v13"/>
              <circle cx="6" cy="18" r="3"/>
              <circle cx="18" cy="16" r="3"/>
            </svg>
            <h3>This playlist is empty</h3>
            <p>Add tracks using the menu button on any track.</p>
          </div>
        ) : (
          <div className="track-list-body">
            {tracks.map((track, index) => {
              const active = currentTrack?.id === track.id;
              const playing = active && isPlaying;

              return (
                <div
                  key={track.id}
                  className={`track-item ${active ? "active" : ""}`}
                  onDoubleClick={() => onToggle(track)}
                >
                  {/* Number / Playing */}
                  <div className="col-num">
                    {playing ? (
                      <div className="playing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    ) : (
                      <span className="track-num">{index + 1}</span>
                    )}
                    <button
                      className="play-btn-hover"
                      onClick={() => onToggle(track)}
                      aria-label={playing ? "Pause" : "Play"}
                    >
                      {playing ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                          <rect x="6" y="4" width="4" height="16" rx="1"/>
                          <rect x="14" y="4" width="4" height="16" rx="1"/>
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                          <polygon points="5 3 19 12 5 21 5 3"/>
                        </svg>
                      )}
                    </button>
                  </div>

                  {/* Cover & Info */}
                  <div className="col-title">
                    <img
                      src={track.coverUrl}
                      alt={`${track.title} cover`}
                      className="track-cover"
                      loading="lazy"
                    />
                    <div className="track-info">
                      <span className={`track-title ${active ? "playing" : ""}`}>
                        {track.title}
                      </span>
                      <span className="track-artist">{track.artist}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="col-actions">
                    <button
                      className={`action-btn fav-btn ${isFavorite(track.id) ? "favorited" : ""}`}
                      onClick={() => onToggleFavorite(track.id)}
                      aria-label={isFavorite(track.id) ? "Remove from favorites" : "Add to favorites"}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={isFavorite(track.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                      </svg>
                    </button>

                    <button
                      className="action-btn remove-btn"
                      onClick={() => {
                        onRemoveTrack(playlistId, track.id);
                        setPlaylist((prev) => ({
                          ...prev,
                          tracks: prev.tracks.filter(
                            (t) => t.trackId !== track.id
                          ),
                        }));
                      }}
                      aria-label="Remove from playlist"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"/>
                        <line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>

                    <button
                      className="action-btn play-btn"
                      onClick={() => onToggle(track)}
                      aria-label={playing ? "Pause" : "Play"}
                    >
                      {playing ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <rect x="6" y="4" width="4" height="16" rx="1"/>
                          <rect x="14" y="4" width="4" height="16" rx="1"/>
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <polygon points="5 3 19 12 5 21 5 3"/>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
