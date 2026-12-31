import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import type { FormEvent } from 'react';
import type { Wishes } from '../store/experienceStore';

const fields: { key: keyof Wishes; label: string; placeholder: string }[] = [
  { key: 'forMyself', label: 'A wish for yourself', placeholder: 'Something you hope to feel or find...' },
  { key: 'for2027', label: 'Something for 2027', placeholder: 'A dream you want to move closer to...' },
  { key: 'forUs', label: 'Something for us', placeholder: 'A little adventure we should have...' },
  { key: 'message', label: 'A note from your heart', placeholder: 'Anything you want to keep close...' }
];

export default function WishComposer({ open, initial, onClose, onPlace }: {
  open: boolean;
  initial: Wishes;
  onClose: () => void;
  onPlace: (wishes: Wishes) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onPlace({
      forMyself: String(data.get('forMyself') ?? ''),
      for2027: String(data.get('for2027') ?? ''),
      forUs: String(data.get('forUs') ?? ''),
      message: String(data.get('message') ?? '')
    });
  }

  return <AnimatePresence>
    {open && <motion.div className="dialog-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.section className="wish-dialog" role="dialog" aria-modal="true" aria-labelledby="wish-title" initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 15, opacity: 0 }}>
        <button className="icon-button dialog-close" type="button" onClick={onClose} aria-label="Close wishes"><X size={18} /></button>
        <div className="eyebrow">A small note for the year ahead</div>
        <h2 id="wish-title">Leave a wish in the light</h2>
        <p className="dialog-intro">Write as much or as little as you like. These stay only on this device.</p>
        <form onSubmit={submit} className="wish-form">
          {fields.map(({ key, label, placeholder }) => <label key={key} className="field-label">
            <span>{label}</span>
            <textarea name={key} defaultValue={initial[key]} placeholder={placeholder} rows={2} maxLength={500} />
          </label>)}
          <div className="dialog-actions">
            <button type="button" className="button button-quiet" onClick={onClose}>Not now</button>
            <button type="submit" className="button button-gold">Place my wishes <span aria-hidden="true">↗</span></button>
          </div>
        </form>
      </motion.section>
    </motion.div>}
  </AnimatePresence>;
}
