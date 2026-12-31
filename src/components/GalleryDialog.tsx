import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useState } from 'react';

export default function GalleryDialog({ open, images, onClose }: { open: boolean; images: readonly string[]; onClose: () => void }) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  return <AnimatePresence>
    {open && <motion.div className="dialog-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.section className="gallery-dialog" role="dialog" aria-modal="true" aria-labelledby="gallery-title" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 14, opacity: 0 }}>
        <button className="icon-button dialog-close" type="button" onClick={onClose} aria-label="Close memories"><X size={18} /></button>
        <div className="eyebrow">Little pieces of our story</div>
        <h2 id="gallery-title">Our memory gallery</h2>
        {images.length ? <div className="memory-grid">{images.map((src, index) => <button key={src} className="memory-image-button" type="button" onClick={() => setSelectedImage(src)} aria-label={`View memory ${index + 1} full screen`}><img src={`${import.meta.env.BASE_URL}${src}`} alt={`Shared memory ${index + 1}`} loading="lazy" /></button>)}</div> : <div className="gallery-empty"><span aria-hidden="true">✳</span><p>Your favorite moments will live here.</p><small>Add image paths to <code>personalization.ts</code> when you’re ready.</small></div>}
      </motion.section>
    </motion.div>}
    {selectedImage && <motion.div className="image-viewer" role="dialog" aria-modal="true" aria-label="Full-screen memory" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedImage(null)}>
      <button className="icon-button image-viewer-close" type="button" aria-label="Close full-screen image" onClick={() => setSelectedImage(null)}><X size={18} /></button>
      <img src={`${import.meta.env.BASE_URL}${selectedImage}`} alt="A shared memory, full screen" />
    </motion.div>}
  </AnimatePresence>;
}
