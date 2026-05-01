import { useState, useEffect, useCallback } from "react";
import { useAuth } from "react-oidc-context";

const API = import.meta.env.VITE_API_URL;

export function usePlaylists() {
  const auth = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = auth.user?.access_token;

  const fetchPlaylists = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/playlists`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setPlaylists(data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch playlists:", err);
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchPlaylists();
  }, [fetchPlaylists]);

  const createPlaylist = useCallback(
    async (name) => {
      const res = await fetch(`${API}/playlists`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });
      const playlist = await res.json();
      setPlaylists((prev) => [...prev, playlist]);
      return playlist;
    },
    [token]
  );

  const deletePlaylist = useCallback(
    async (id) => {
      await fetch(`${API}/playlists/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setPlaylists((prev) => prev.filter((p) => p.id !== id));
    },
    [token]
  );

  const renamePlaylist = useCallback(
    async (id, name) => {
      const res = await fetch(`${API}/playlists/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });
      const updated = await res.json();
      setPlaylists((prev) =>
        prev.map((p) => (p.id === id ? updated : p))
      );
    },
    [token]
  );

  const getPlaylist = useCallback(
    async (id) => {
      const res = await fetch(`${API}/playlists/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.json();
    },
    [token]
  );

  const addTrack = useCallback(
    async (playlistId, trackId, position = 0) => {
      await fetch(`${API}/playlists/${playlistId}/tracks`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ trackId, position }),
      });
    },
    [token]
  );

  const removeTrack = useCallback(
    async (playlistId, trackId) => {
      await fetch(`${API}/playlists/${playlistId}/tracks/${trackId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    [token]
  );

  return {
    playlists,
    loading,
    createPlaylist,
    deletePlaylist,
    renamePlaylist,
    getPlaylist,
    addTrack,
    removeTrack,
    refresh: fetchPlaylists,
  };
}