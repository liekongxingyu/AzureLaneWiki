import { useCallback, useEffect, useRef, useState } from 'react';
import { getMediaUrl } from '../api/wikiApi';

export function useAudioPlayer() {
  const audioRef = useRef(null);
  const [playingId, setPlayingId] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const [errorId, setErrorId] = useState(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingId(null);
    setLoadingId(null);
  }, []);

  const togglePlay = useCallback(
    (id, rawUrl) => {
      if (!rawUrl) return;
      setErrorId(null);

      if (playingId === id) {
        stop();
        return;
      }

      stop();
      setLoadingId(id);

      const audio = new Audio(getMediaUrl(rawUrl));
      audioRef.current = audio;

      audio.addEventListener('playing', () => {
        setLoadingId(null);
        setPlayingId(id);
      });

      audio.addEventListener('ended', () => {
        setPlayingId(null);
        setLoadingId(null);
      });

      audio.addEventListener('error', () => {
        setLoadingId(null);
        setPlayingId(null);
        setErrorId(id);
      });

      audio.play().catch(() => {
        setLoadingId(null);
        setPlayingId(null);
        setErrorId(id);
      });
    },
    [playingId, stop]
  );

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  return { playingId, loadingId, errorId, togglePlay, stop };
}
