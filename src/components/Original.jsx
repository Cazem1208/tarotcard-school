import { useEffect, useState } from 'react';
import { CARDS } from '../data/cards';
import { originalUrl } from '../summon/faces';

// The traditional card, as a reference. Tap to see it large.
export function Original({ cardId }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const escape = e => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [open]);
  return (
    <figure className={open ? 'original open' : 'original'}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <img src={originalUrl(cardId)} alt={`1909 original of ${CARDS[cardId].name}`} />
      </button>
      <span className="year" aria-hidden="true">1909</span>
      <figcaption>1909 original, by Pamela Colman Smith</figcaption>
    </figure>
  );
}
