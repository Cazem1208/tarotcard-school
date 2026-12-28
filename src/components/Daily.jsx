import { useState } from 'react';
import { Back } from './Back';
import { Face } from './Face';
import { tap } from './uiSound';
import { todays, drawToday } from '../logic/daily';
import { useLang } from '../i18n';

// One card to turn over each day. Once turned it leads to its page.
export function Daily({ save, onSave }) {
  const { t, cards } = useLang();
  const card = todays(save.daily), [fresh, setFresh] = useState(false);
  const turn = () => { tap('flip', save.settings.mute); setTimeout(() => tap('reveal', save.settings.mute), 350); setFresh(true); onSave({ ...save, daily: drawToday() }); };
  const picture = (
    <span className={`daily-card${card ? ' up' : ''}${fresh ? ' fresh' : ''}`}><span className="flip">
      <span className="under"><Back /></span><span className="over">{card && <Face id={card.id} />}</span>
    </span></span>
  );
  if (!card) return <button type="button" className="thing daily" onClick={turn}>{picture}<strong>{t('Card of the day')}</strong><span>{t('Turn over one card for today')}</span></button>;
  const named = cards[card.id], side = card.reversed ? named.reversed : named;
  return (
    <a className="thing daily" href={`#/card/${card.id}`}>{picture}<strong>{t('Card of the day')}</strong><span><b>{card.reversed ? t('{card}, reversed', { card: named.name }) : named.name}</b><br />{side.short}</span></a>
  );
}
