import { useState } from "react";
import "./Sidebar.css";

export default function Sidebar({
  playlists,
  activeView,
  onSelectView,
  onCreatePlaylist,
  onDeletePlaylist,
  isAdmin,
  isOpen,
}) {
  const [newName, setNewName] = useState("");

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreatePlaylist(newName.trim());
    setNewName("");
  };

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M9 8.5V15.5L16 12L9 8.5Z" fill="currentColor"/>
          </svg>
        </div>
        <span className="logo-text">Melo</span>
      </div>

      {/* Main Navigation */}
      <nav className="sidebar-nav">
        <button
          className={`nav-item ${activeView === "all" ? "active" : ""}`}
          onClick={() => onSelectView("all")}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <span>Home</span>
        </button>
        
        <button
          className={`nav-item ${activeView === "favorites" ? "active" : ""}`}
          onClick={() => onSelectView("favorites")}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          <span>Favorites</span>
        </button>
      </nav>

      {/* Playlists Section */}
      <div className="sidebar-section">
        <div className="section-header">
          <h3>Your Playlists</h3>
        </div>
        
        <form onSubmit={handleCreate} className="new-playlist-form">
          <input
            type="text"
            placeholder="Create playlist..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button type="submit" className="create-btn" aria-label="Create playlist">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
        </form>
        
        <div className="playlist-list">
          {playlists.length === 0 ? (
            <p className="no-playlists">No playlists yet</p>
          ) : (
            playlists.map((p) => (
              <div
                key={p.id}
                className={`playlist-item ${activeView === p.id ? "active" : ""}`}
              >
                <button
                  className="playlist-btn"
                  onClick={() => onSelectView(p.id)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18V5l12-2v13"/>
                    <circle cx="6" cy="18" r="3"/>
                    <circle cx="18" cy="16" r="3"/>
                  </svg>
                  <span className="playlist-name">{p.name}</span>
                </button>
                <button
                  className="delete-btn"
                  onClick={() => onDeletePlaylist(p.id)}
                  aria-label={`Delete ${p.name}`}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Admin Section */}
      {isAdmin && (
        <div className="sidebar-section admin-section">
          <div className="section-header">
            <h3>Admin</h3>
          </div>
          <button
            className={`nav-item ${activeView === "admin" ? "active" : ""}`}
            onClick={() => onSelectView("admin")}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            <span>Upload Track</span>
          </button>
        </div>
      )}
    </aside>
  );
}
