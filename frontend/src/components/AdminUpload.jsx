import { useState, useRef } from "react";
import { useAuth } from "react-oidc-context";
import "./AdminUpload.css";

const API = import.meta.env.VITE_API_URL;

export default function AdminUpload({ onTrackUploaded }) {
  const auth = useAuth();
  const token = auth.user?.access_token;

  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [genre, setGenre] = useState("");
  const [status, setStatus] = useState(null); // null | "uploading" | "success" | "error"
  const [progress, setProgress] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const audioRef = useRef(null);
  const coverRef = useRef(null);

  const reset = () => {
    setTitle("");
    setArtist("");
    setGenre("");
    setStatus(null);
    setProgress("");
    setErrorMsg("");
    if (audioRef.current) audioRef.current.value = "";
    if (coverRef.current) coverRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const audioFile = audioRef.current?.files?.[0];
    const coverFile = coverRef.current?.files?.[0];

    if (!title.trim() || !artist.trim()) {
      setErrorMsg("Title and artist are required.");
      setStatus("error");
      return;
    }
    if (!audioFile) {
      setErrorMsg("Please select an audio file.");
      setStatus("error");
      return;
    }
    if (!coverFile) {
      setErrorMsg("Please select a cover image.");
      setStatus("error");
      return;
    }

    setStatus("uploading");
    setErrorMsg("");

    try {
      // 1. Create track record & get presigned URLs
      setProgress("Creating track record...");
      const res = await fetch(`${API}/admin/tracks`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          artist: artist.trim(),
          genre: genre.trim() || "General",
        }),
      });

      if (res.status === 403) {
        throw new Error("Access denied — you are not an admin.");
      }
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const { audioUploadUrl, coverUploadUrl } = await res.json();

      // 2. Upload audio file
      setProgress("Uploading audio...");
      const audioRes = await fetch(audioUploadUrl, {
        method: "PUT",
        headers: { "Content-Type": "audio/mpeg" },
        body: audioFile,
      });
      if (!audioRes.ok) throw new Error("Audio upload failed.");

      // 3. Upload cover image
      setProgress("Uploading cover image...");
      const coverRes = await fetch(coverUploadUrl, {
        method: "PUT",
        headers: { "Content-Type": "image/jpeg" },
        body: coverFile,
      });
      if (!coverRes.ok) throw new Error("Cover upload failed.");

      setProgress("Done!");
      setStatus("success");

      if (onTrackUploaded) onTrackUploaded();
    } catch (err) {
      console.error("Upload failed:", err);
      setErrorMsg(err.message);
      setStatus("error");
    }
  };

  return (
    <div className="admin-upload">
      <div className="upload-header">
        <div className="upload-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </div>
        <h2>Upload New Track</h2>
        <p>Add a new track to your music library</p>
      </div>

      <form onSubmit={handleSubmit} className="upload-form">
        <div className="form-group">
          <label htmlFor="title">
            Title <span className="required">*</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter track title"
            disabled={status === "uploading"}
          />
        </div>

        <div className="form-group">
          <label htmlFor="artist">
            Artist <span className="required">*</span>
          </label>
          <input
            id="artist"
            type="text"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="Enter artist name"
            disabled={status === "uploading"}
          />
        </div>

        <div className="form-group">
          <label htmlFor="genre">Genre</label>
          <input
            id="genre"
            type="text"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="e.g., Pop, Rock, Jazz (default: General)"
            disabled={status === "uploading"}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="audio">
              Audio File (MP3) <span className="required">*</span>
            </label>
            <div className="file-input-wrapper">
              <input
                id="audio"
                type="file"
                accept="audio/mpeg,audio/mp3"
                ref={audioRef}
                disabled={status === "uploading"}
              />
              <div className="file-input-label">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18V5l12-2v13"/>
                  <circle cx="6" cy="18" r="3"/>
                  <circle cx="18" cy="16" r="3"/>
                </svg>
                <span>Choose audio file</span>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="cover">
              Cover Image (JPG) <span className="required">*</span>
            </label>
            <div className="file-input-wrapper">
              <input
                id="cover"
                type="file"
                accept="image/jpeg,image/jpg"
                ref={coverRef}
                disabled={status === "uploading"}
              />
              <div className="file-input-label">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
                <span>Choose image file</span>
              </div>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="submit" 
            className="submit-btn"
            disabled={status === "uploading"}
          >
            {status === "uploading" ? (
              <>
                <div className="loading-spinner small"></div>
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                <span>Upload Track</span>
              </>
            )}
          </button>

          {status === "success" && (
            <button type="button" onClick={reset} className="reset-btn">
              Upload Another
            </button>
          )}
        </div>
      </form>

      {/* Status Messages */}
      {status === "uploading" && (
        <div className="status-message uploading">
          <div className="loading-spinner"></div>
          <span>{progress}</span>
        </div>
      )}

      {status === "success" && (
        <div className="status-message success">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
          <span>Track uploaded successfully!</span>
        </div>
      )}

      {status === "error" && (
        <div className="status-message error">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
