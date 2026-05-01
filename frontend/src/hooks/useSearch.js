import { useState, useCallback } from "react";
import { useAuth } from "react-oidc-context";

const API = import.meta.env.VITE_API_URL;

export function useSearch() {
  const auth = useAuth();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const token = auth.user?.access_token;

  const search = useCallback(
    async (query) => {
      setLoading(true);
      try {
        const res = await fetch(
          `${API}/tracks/search?q=${encodeURIComponent(query)}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setResults(data);
      } catch (err) {
        console.error("Search failed:", err);
        setResults([]);
      }
      setLoading(false);
    },
    [token]
  );

  const clearSearch = useCallback(() => {
    setResults(null);
  }, []);

  return { results, loading, search, clearSearch };
}