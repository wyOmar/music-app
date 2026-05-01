import { useState, useRef, useEffect, useCallback } from "react";
import { useAuth } from "react-oidc-context";

const API = import.meta.env.VITE_API_URL;

export function usePlayer() {
  const auth = useAuth();
  const audioRef = useRef(new Audio());
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(false);

  const token = auth.user?.access_token;

  useEffect(() => {
    const audio = audioRef.current;

    const onTimeUpdate = () => setProgress(audio.currentTime);
    const onDurationChange = () => setDuration(audio.duration || 0);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("ended", onEnded);
      audio.pause();
    };
  }, []);

  const play = useCallback(
    async (track) => {
      const audio = audioRef.current;

      if (track && track.id !== currentTrack?.id) {
        setLoading(true);
        try {
          const res = await fetch(`${API}/tracks/${track.id}/stream`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const { url } = await res.json();
          audio.src = url;
          setCurrentTrack(track);
        } catch (err) {
          console.error("Failed to get stream URL:", err);
          setLoading(false);
          return;
        }
        setLoading(false);
      }

      audio.play();
      setIsPlaying(true);
    },
    [currentTrack, token]
  );

  const pause = useCallback(() => {
    audioRef.current.pause();
    setIsPlaying(false);
  }, []);

  const toggle = useCallback(
    (track) => {
      if (track && track.id !== currentTrack?.id) {
        play(track);
      } else if (isPlaying) {
        pause();
      } else {
        play();
      }
    },
    [currentTrack, isPlaying, play, pause]
  );

  const seek = useCallback((time) => {
    audioRef.current.currentTime = time;
  }, []);

  return {
    currentTrack,
    isPlaying,
    progress,
    duration,
    loading,
    play,
    pause,
    toggle,
    seek,
  };
}