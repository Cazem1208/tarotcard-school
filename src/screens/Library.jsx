import { useState } from 'react';
import { SIGNS } from '../data/astro';
import { Face } from '../components/Face';
import { useLang } from '../i18n';

export function Library() {
  const { t, cards } = useLang();
  const [sign, setSign] = useState('');
  const mine = SIGNS.find(s => s.name === sign);
  return (
    <main className="library">
      <header>
        <h1>{t('Card library')}</h1>
        <label>{t('Your star sign')}
          <select value={sign} onChange={e => setSign(e.target.value)}>
            <option value="">{t('Choose one')}</option>
            {SIGNS.map(s => <option key={s.name} value={s.name}>{t('{sign}, {dates}', { sign: t(s.name), dates: t(s.dates) })}</option>)}
          </select>
        </label>
      </header>
      {mine && <p className="yours" role="status">{t('{sign}\'s card is ', { sign: t(mine.name) })}<a href={`#/card/${mine.card}`}>{cards[mine.card].name}</a>{t('. It is glowing below.')}</p>}
      <ul>
        {cards.map(c => (
          <li key={c.id} className={mine?.card === c.id ? 'mine' : undefined}>
            <a href={`#/card/${c.id}`}>
              <Face id={c.id} />
              <span>{`${c.numeral} ${c.name}`}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
