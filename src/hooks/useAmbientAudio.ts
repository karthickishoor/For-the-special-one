import { useCallback, useEffect, useRef, useState } from 'react';
import { personalization } from '../config/personalization';

export function useAmbientAudio() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolume] = useState(0.24);

  const toggle = useCallback(async () => {
    if (!audio.current) {
      audio.current = new Audio(`${import.meta.env.BASE_URL}${personalization.audioSrc}`);
      audio.current.loop = true;
      audio.current.preload = 'none';
      audio.current.volume = volume;
    }

    if (enabled) {
      audio.current.pause();
      setEnabled(false);
      return;
    }

    try {
      await audio.current.play();
      setEnabled(true);
    } catch {
      setEnabled(false);
    }
  }, [enabled, volume]);

  const changeVolume = useCallback((nextVolume: number) => {
    setVolume(nextVolume);
    if (audio.current) audio.current.volume = nextVolume;
  }, []);

  useEffect(() => () => {
    audio.current?.pause();
    if (audio.current) audio.current.src = '';
  }, []);

  return { enabled, volume, toggle, changeVolume };
}
