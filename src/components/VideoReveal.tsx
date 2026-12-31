import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function VideoReveal({ open, src, caption, onClose }: {
  open: boolean;
  src: string;
  caption: string;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playbackFailed, setPlaybackFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    void video.play().then(() => setPlaybackFailed(false)).catch(() => setPlaybackFailed(true));
    return () => {
      video.pause();
      video.currentTime = 0;
    };
  }, [open, src]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  function toggleSound() {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
  }

  return <AnimatePresence>
    {open && <motion.div className="video-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.section className="video-panel" role="dialog" aria-modal="true" aria-labelledby="video-caption" initial={{ y: 24, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 16, scale: 0.98, opacity: 0 }}>
        <button className="icon-button video-close" type="button" onClick={onClose} aria-label="Close New Year video"><X size={18} /></button>
        <div className="video-label"><span className="video-label-star">✦</span> A LITTLE SURPRISE, JUST FOR YOU</div>
        <video
          ref={videoRef}
          className="surprise-video"
          src={src}
          autoPlay
          muted={muted}
          playsInline
          controls
          preload="auto"
          aria-label={caption}
          onError={() => setPlaybackFailed(true)}
          onCanPlay={() => setPlaybackFailed(false)}
        />
        {playbackFailed && <button className="video-retry" type="button" onClick={() => { void videoRef.current?.play().then(() => setPlaybackFailed(false)).catch(() => setPlaybackFailed(true)); }}>Tap to play video</button>}
        <div className="video-footer">
          <h2 id="video-caption">{caption}</h2>
          <button className="button button-outline video-sound" type="button" onClick={toggleSound}>
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            {muted ? 'Turn sound on' : 'Mute video'}
          </button>
        </div>
      </motion.section>
    </motion.div>}
  </AnimatePresence>;
}
