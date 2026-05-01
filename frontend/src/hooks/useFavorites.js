import { useState, useEffect, useCallback } from "react";
import { useAuth } from "react-oidc-context";

const API = import.meta.env.VITE_API_URL;

export function useFavorites() {
  const auth = useAuth();
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const token = auth.user?.access_token;

  useEffect(() => {
    if (!token) return;

    fetch(`${API}/favorites`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setFavoriteIds(new Set(data.map((f) => f.trackId)));
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch favorites:", err);
        setLoading(false);
      });
  }, [token]);

  const isFavorite = useCallback(
    (trackId) => favoriteIds.has(trackId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    async (trackId) => {
      const isFav = favoriteIds.has(trackId);

      // Optimistic update
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (isFav) {
          next.delete(trackId);
        } else {
          next.add(trackId);
        }
        return next;
      });

      try {
        await fetch(`${API}/favorites/${trackId}`, {
          method: isFav ? "DELETE" : "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (err) {
        console.error("Failed to toggle favorite:", err);
        // Revert on error
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          if (isFav) {
            next.add(trackId);
          } else {
            next.delete(trackId);
          }
          return next;
        });
      }
    },
    [favoriteIds, token]
  );

  return { favoriteIds, isFavorite, toggleFavorite, loading };
}