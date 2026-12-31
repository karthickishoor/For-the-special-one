import { useCallback, useEffect, useRef, useState } from 'react';
import { personalization } from '../config/personalization';

export function useAmbientAudio() {
  const context = useRef<AudioContext | null>(null);
  const master = useRef<GainNode | null>(null);
  const media = useRef<HTMLAudioElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolume] = useState(0.24);

  const toggle = useCallback(async () => {
    if (personalization.audioSrc.trim()) {
      if (!media.current) {
        const relativePath = personalization.audioSrc.replace(/^\/+/, '');
        media.current = new Audio(`${import.meta.env.BASE_URL}${relativePath}`);
        media.current.loop = true;
      }
      media.current.volume = volume;
      if (enabled) {
        media.current.pause();
        setEnabled(false);
      } else {
        try {
          await media.current.play();
          setEnabled(true);
        } catch {
          setEnabled(false);
        }
      }
      return;
    }
    if (!context.current) {
      const audio = new AudioContext();
      const gain = audio.createGain();
      const filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 720;
      gain.gain.value = 0;
      filter.connect(gain);
      gain.connect(audio.destination);
      [110, 164.81, 220.1].forEach((frequency, index) => {
        const oscillator = audio.createOscillator();
        const voice = audio.createGain();
        oscillator.type = index === 1 ? 'sine' : 'triangle';
        oscillator.frequency.value = frequency;
        voice.gain.value = index === 2 ? 0.11 : 0.2;
        oscillator.connect(voice);
        voice.connect(filter);
        oscillator.start();
      });
      context.current = audio;
      master.current = gain;
    }
    const audio = context.current;
    const gain = master.current;
    if (!audio || !gain) return;
    await audio.resume();
    const nextEnabled = !enabled;
    gain.gain.setTargetAtTime(nextEnabled ? volume * 0.25 : 0, audio.currentTime, 0.35);
    setEnabled(nextEnabled);
  }, [enabled, volume]);

  const changeVolume = useCallback((value: number) => {
    setVolume(value);
    if (media.current) media.current.volume = value;
    if (enabled && context.current && master.current) {
      master.current.gain.setTargetAtTime(value * 0.25, context.current.currentTime, 0.12);
    }
  }, [enabled]);

  useEffect(() => () => {
    media.current?.pause();
    void context.current?.close();
  }, []);
  return { enabled, volume, toggle, changeVolume };
}
