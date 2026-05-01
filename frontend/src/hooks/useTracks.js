import { useState, useEffect, useCallback } from "react";
import { useAuth } from "react-oidc-context";

const API = import.meta.env.VITE_API_URL;

export function useTracks() {
  const auth = useAuth();
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (!auth.user?.access_token) return;

    setLoading(true);
    fetch(`${API}/tracks`, {
      headers: {
        Authorization: `Bearer ${auth.user.access_token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setTracks(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch tracks:", err);
        setError(err.message);
        setLoading(false);
      });
  }, [auth.user?.access_token, refreshKey]);

  return { tracks, loading, error, refresh };
}