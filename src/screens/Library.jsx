import { useState } from 'react';
import { SIGNS } from '../data/astro';
import { CHAPTERS } from '../data/suits';
import { learnedIds } from '../logic/lessons';
import { Face } from '../components/Face';
import { Chapters } from '../components/Chapters';
import { Emblem } from '../components/Emblem';
import { useLang } from '../i18n';

const holds = (card, words) => [card.name, ...card.keywords, ...card.reversed.keywords].some(line => line.toLowerCase().includes(words));

export function Library({ save, chapter = 'all' }) {
  const { t, cards, list } = useLang();
  const [sign, setSign] = useState(''), [search, setSearch] = useState('');
  const mine = SIGNS.find(s => s.name === sign), glowing = mine ? [mine.card, ...mine.minor] : [];
  const learned = learnedIds(save?.passed ?? []), words = search.trim().toLowerCase();
  const link = id => <a key={id} href={`#/card/${id}`}>{cards[id].name}</a>;
  // a search or a star sign looks through the whole deck
  const parts = CHAPTERS.filter(c => chapter === 'all' || words || mine || c.key === chapter)
    .map(c => ({ ...c, cards: cards.filter(card => (card.suit ?? 'major') === c.key && (!words || holds(card, words))) })).filter(c => c.cards.length);
  return (
    <main className="library">
      <header>
        <div><h1>{t('Card library')}</h1><p className="learned">{t('You have learned {n} of 78 cards.', { n: learned.size })}</p></div>
        <div className="finders">
          <label>{t('Find a card')}<input type="search" value={search} placeholder={t('A name or a word, like love')} onChange={e => setSearch(e.target.value)} /></label>
          <label>{t('Your star sign')}
            <select value={sign} onChange={e => setSign(e.target.value)}>
              <option value="">{t('Choose one')}</option>
              {SIGNS.map(s => <option key={s.name} value={s.name}>{t('{sign}, {dates}', { sign: t(s.name), dates: t(s.dates) })}</option>)}
            </select>
          </label>
        </div>
      </header>
      <Chapters to="library" chosen={words || mine ? 'all' : chapter} all />
      {mine && <p className="yours" role="status">{t('{sign}\'s card is ', { sign: t(mine.name) })}{link(mine.card)}{t('. Its three Minor cards are ')}{mine.minor.map((id, i) => <span key={id}>{i > 0 && list(['', ''])}{link(id)}</span>)}{t('. They are glowing below.')}</p>}
      {!parts.length && <p className="yours" role="status">{t('No card matches “{words}”.', { words: search.trim() })}</p>}
      {parts.map(part => (
        <section key={part.key} className={part.key}>
          <h2><Emblem of={part.key} />{t(part.name)} <small>{t(part.about)}</small></h2>
          <ul>
            {part.cards.map(c => (
              <li key={c.id} className={glowing.includes(c.id) ? 'mine' : undefined}>
                <a href={`#/card/${c.id}`}>
                  <Face id={c.id} />
                  <span>{[c.numeral, c.name].filter(Boolean).join(' ')}</span>
                  {learned.has(c.id) && <b className="known" title={t('Learned')} aria-label={t('Learned')}>✦</b>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
