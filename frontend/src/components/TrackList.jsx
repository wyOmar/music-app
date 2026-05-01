import { useState } from "react";
import "./TrackList.css";

export default function TrackList({
  tracks,
  currentTrack,
  isPlaying,
  onToggle,
  isFavorite,
  onToggleFavorite,
  playlists,
  onAddToPlaylist,
}) {
  const [openMenuId, setOpenMenuId] = useState(null);

  if (tracks.length === 0) {
    return (
      <div className="track-list-empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10"/>
          <polygon points="10 8 16 12 10 16 10 8"/>
        </svg>
        <p>No tracks found</p>
      </div>
    );
  }

  return (
    <div className="track-list">
      {/* Table Header */}
      <div className="track-list-header">
        <div className="col-num">#</div>
        <div className="col-title">Title</div>
        <div className="col-genre">Genre</div>
        <div className="col-actions"></div>
      </div>

      {/* Track Items */}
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
              {/* Track Number / Playing Indicator */}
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

              {/* Genre */}
              <div className="col-genre">
                <span className="genre-badge">{track.genre || "General"}</span>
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

                <div className="playlist-dropdown">
                  <button
                    className="action-btn add-btn"
                    onClick={() => setOpenMenuId(openMenuId === track.id ? null : track.id)}
                    aria-label="Add to playlist"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="1"/>
                      <circle cx="12" cy="5" r="1"/>
                      <circle cx="12" cy="19" r="1"/>
                    </svg>
                  </button>

                  {openMenuId === track.id && (
                    <div className="playlist-menu">
                      <div className="menu-header">Add to playlist</div>
                      {playlists.length === 0 ? (
                        <div className="menu-empty">No playlists yet</div>
                      ) : (
                        playlists.map((p) => (
                          <button
                            key={p.id}
                            className="menu-item"
                            onClick={() => {
                              onAddToPlaylist(p.id, track.id);
                              setOpenMenuId(null);
                            }}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M9 18V5l12-2v13"/>
                              <circle cx="6" cy="18" r="3"/>
                              <circle cx="18" cy="16" r="3"/>
                            </svg>
                            {p.name}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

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

      {/* Click outside to close menu */}
      {openMenuId && (
        <div 
          className="menu-overlay"
          onClick={() => setOpenMenuId(null)}
        />
      )}
    </div>
  );
}
