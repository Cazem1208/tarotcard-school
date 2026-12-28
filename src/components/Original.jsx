import { useEffect, useState } from 'react';
import { originalUrl } from '../summon/faces';
import { useLang } from '../i18n';

// The traditional card, as a reference. Tap to see it large.
export function Original({ cardId }) {
  const { t, cards } = useLang();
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
        <img src={originalUrl(cardId)} alt={t('1909 original of {card}', { card: cards[cardId].name })} />
      </button>
      <span className="year" aria-hidden="true">1909</span>
      <figcaption>{t('1909 original, by Pamela Colman Smith')}</figcaption>
    </figure>
  );
}
