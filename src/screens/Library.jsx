import { useState } from 'react';
import { CARDS } from '../data/cards';
import { SIGNS } from '../data/astro';
import { Face } from '../components/Face';

export function Library() {
  const [sign, setSign] = useState('');
  const mine = SIGNS.find(s => s.name === sign);
  return (
    <main className="library">
      <header>
        <h1>Card library</h1>
        <label>Your star sign
          <select value={sign} onChange={e => setSign(e.target.value)}>
            <option value="">Choose one</option>
            {SIGNS.map(s => <option key={s.name} value={s.name}>{`${s.name}, ${s.dates}`}</option>)}
          </select>
        </label>
      </header>
      {mine && <p className="yours" role="status">{`${mine.name}'s card is `}<a href={`#/card/${mine.card}`}>{CARDS[mine.card].name}</a>. It is glowing below.</p>}
      <ul>
        {CARDS.map(c => (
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
