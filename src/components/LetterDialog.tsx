import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function LetterDialog({ open, message, onClose }: { open: boolean; message: string; onClose: () => void }) {
  const [visible, setVisible] = useState('');
  useEffect(() => {
    if (!open) return;
    setVisible('');
    let index = 0;
    const timer = window.setInterval(() => {
      index += 2;
      setVisible(message.slice(0, index));
      if (index >= message.length) window.clearInterval(timer);
    }, 22);
    return () => window.clearInterval(timer);
  }, [open, message]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return <AnimatePresence>
    {open && <motion.div className="dialog-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.section className="letter-dialog" role="dialog" aria-modal="true" aria-labelledby="letter-title" initial={{ y: 20, rotateX: -4, opacity: 0 }} animate={{ y: 0, rotateX: 0, opacity: 1 }} exit={{ y: 14, opacity: 0 }}>
        <button className="icon-button letter-close" type="button" onClick={onClose} aria-label="Close letter"><X size={18} /></button>
        <div className="letter-mark">A LITTLE MESSAGE FOR YOU</div>
        <h2 id="letter-title">When a year turns over</h2>
        <p className="letter-copy">{visible}<span className="typing-caret" aria-hidden="true">|</span></p>
        <div className="letter-signoff">with all my heart <span>♥</span></div>
      </motion.section>
    </motion.div>}
  </AnimatePresence>;
}
