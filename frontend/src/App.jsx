import { useState } from "react";
import { useAuth } from "react-oidc-context";
import { useTracks } from "./hooks/useTracks";
import { usePlayer } from "./hooks/usePlayer";
import { useFavorites } from "./hooks/useFavorites";
import { usePlaylists } from "./hooks/usePlaylists";
import { useSearch } from "./hooks/useSearch";
import { useAdmin } from "./hooks/useAdmin";
import LoginScreen from "./components/LoginScreen";
import TrackList from "./components/TrackList";
import Player from "./components/Player";
import Sidebar from "./components/Sidebar";
import PlaylistView from "./components/PlaylistView";
import SearchBar from "./components/SearchBar";
import AdminUpload from "./components/AdminUpload";
import "./App.css";

export default function App() {
  const auth = useAuth();
  const { tracks, loading: tracksLoading, error, refresh } = useTracks();
  const player = usePlayer();
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites();
  const {
    playlists,
    createPlaylist,
    deletePlaylist,
    getPlaylist,
    addTrack,
    removeTrack,
  } = usePlaylists();
  const {
    results: searchResults,
    loading: searchLoading,
    search,
    clearSearch,
  } = useSearch();
  const { isAdmin } = useAdmin();

  const [activeView, setActiveView] = useState("all");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (auth.isLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (auth.error) {
    return (
      <div className="error-screen">
        <div className="error-card">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <h2>Authentication Error</h2>
          <p>{auth.error.message}</p>
        </div>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return <LoginScreen onLogin={() => auth.signinRedirect()} />;
  }

  const favoriteTracks = tracks.filter((t) => favoriteIds.has(t.id));
  const isPlaylistView =
    activeView !== "all" &&
    activeView !== "favorites" &&
    activeView !== "admin";
  const displayTracks = searchResults !== null ? searchResults : tracks;

  const getViewTitle = () => {
    if (activeView === "all") return "All Tracks";
    if (activeView === "favorites") return "Favorites";
    if (activeView === "admin") return "Upload Track";
    return null;
  };

  return (
    <div className="app-layout">
      {/* Mobile Menu Button */}
      <button 
        className="mobile-menu-btn"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle menu"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6"/>
          <line x1="3" y1="12" x2="21" y2="12"/>
          <line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        playlists={playlists}
        activeView={activeView}
        onSelectView={(view) => {
          setActiveView(view);
          clearSearch();
          setSidebarOpen(false);
        }}
        onCreatePlaylist={createPlaylist}
        onDeletePlaylist={(id) => {
          deletePlaylist(id);
          if (activeView === id) setActiveView("all");
        }}
        isAdmin={isAdmin}
        isOpen={sidebarOpen}
      />

      <div className="main-content">
        <header className="app-header">
          <div className="header-left">
            {getViewTitle() && <h1 className="view-title">{getViewTitle()}</h1>}
          </div>
          <div className="header-right">
            <div className="user-menu">
              <div className="user-avatar">
                {auth.user?.profile?.name?.[0]?.toUpperCase() || "U"}
              </div>
              <button 
                className="sign-out-btn"
                onClick={async () => {
                  await auth.removeUser();
                  window.location.href =
                    "https://vincentchan-music.auth.eu-west-2.amazoncognito.com/logout?" +
                    "client_id=19ebh6rgpuehd5uloac36m1vqp&" +
                    "logout_uri=https://music.vincentchan.uk/";
                }}
              >
                Sign out
              </button>
            </div>
          </div>
        </header>

        <main className="main-scroll-area">
          {activeView === "all" && (
            <div className="search-section">
              <SearchBar onSearch={search} onClear={clearSearch} />
            </div>
          )}

          {tracksLoading && (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading tracks...</p>
            </div>
          )}

          {error && (
            <div className="error-state">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <p>Error: {error}</p>
            </div>
          )}

          {!tracksLoading && !error && activeView === "all" && (
            <div className="tracks-section">
              {searchLoading && (
                <div className="search-loading">
                  <div className="loading-spinner"></div>
                  <span>Searching...</span>
                </div>
              )}
              {searchResults !== null && !searchLoading && (
                <p className="search-results-count">
                  {searchResults.length} result{searchResults.length !== 1 ? "s" : ""} found
                </p>
              )}
              <TrackList
                tracks={displayTracks}
                currentTrack={player.currentTrack}
                isPlaying={player.isPlaying}
                onToggle={player.toggle}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                playlists={playlists}
                onAddToPlaylist={addTrack}
              />
            </div>
          )}

          {!tracksLoading && !error && activeView === "favorites" && (
            <div className="favorites-section">
              {favoriteTracks.length === 0 ? (
                <div className="empty-state">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                  <h3>No favorites yet</h3>
                  <p>Click the heart icon on any track to add it to your favorites.</p>
                </div>
              ) : (
                <TrackList
                  tracks={favoriteTracks}
                  currentTrack={player.currentTrack}
                  isPlaying={player.isPlaying}
                  onToggle={player.toggle}
                  isFavorite={isFavorite}
                  onToggleFavorite={toggleFavorite}
                  playlists={playlists}
                  onAddToPlaylist={addTrack}
                />
              )}
            </div>
          )}

          {activeView === "admin" && isAdmin && (
            <AdminUpload onTrackUploaded={refresh} />
          )}

          {!tracksLoading && !error && isPlaylistView && (
            <PlaylistView
              playlistId={activeView}
              allTracks={tracks}
              getPlaylist={getPlaylist}
              onRemoveTrack={removeTrack}
              currentTrack={player.currentTrack}
              isPlaying={player.isPlaying}
              onToggle={player.toggle}
              isFavorite={isFavorite}
              onToggleFavorite={toggleFavorite}
            />
          )}
        </main>

        <Player
          track={player.currentTrack}
          isPlaying={player.isPlaying}
          progress={player.progress}
          duration={player.duration}
          onToggle={() => player.toggle()}
          onSeek={player.seek}
        />
      </div>
    </div>
  );
}
