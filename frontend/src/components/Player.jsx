import "./Player.css";

export default function Player({
  track,
  isPlaying,
  progress,
  duration,
  onToggle,
  onSeek,
}) {
  if (!track) return null;

  function formatTime(s) {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  }

  const progressPercent = duration ? (progress / duration) * 100 : 0;

  return (
    <div className="player">
      {/* Track Info */}
      <div className="player-left">
        <img
          src={track.coverUrl}
          alt={`${track.title} cover`}
          className="player-cover"
        />
        <div className="player-info">
          <span className="player-title">{track.title}</span>
          <span className="player-artist">{track.artist}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="player-center">
        <div className="player-controls">
          <button 
            className="control-btn main-btn"
            onClick={() => onToggle()}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1"/>
                <rect x="14" y="4" width="4" height="16" rx="1"/>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
            )}
          </button>
        </div>

        <div className="player-progress">
          <span className="time current">{formatTime(progress)}</span>
          <div className="seek-wrapper">
            <div 
              className="seek-fill" 
              style={{ width: `${progressPercent}%` }}
            />
            <input
              type="range"
              min={0}
              max={duration || 0}
              value={progress}
              step={0.1}
              onChange={(e) => onSeek(parseFloat(e.target.value))}
              className="seek-bar"
              aria-label="Seek"
            />
          </div>
          <span className="time duration">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right Side (Volume placeholder) */}
      <div className="player-right">
        <button className="control-btn volume-btn" aria-label="Volume">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
