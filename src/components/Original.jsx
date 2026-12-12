import { useState } from 'react';
import { CARDS } from '../data/cards';
import { originalUrl } from '../summon/faces';

// The traditional card, as a reference. Tap to see it large.
export function Original({ cardId, turned = false }) {
  const [open, setOpen] = useState(false);
  return (
    <figure className={open ? 'original open' : 'original'}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <img className={turned ? 'turned' : undefined} src={originalUrl(cardId)} alt={`1909 original of ${CARDS[cardId].name}`} />
      </button>
      <span className="year" aria-hidden="true">1909</span>
      <figcaption>1909 original, by Pamela Colman Smith</figcaption>
    </figure>
  );
}
