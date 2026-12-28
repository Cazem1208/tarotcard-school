import { useEffect, useRef, useState } from 'react';
import { signOf } from '../data/astro';
import { RANK_WORDS, chapterOf } from '../data/suits';
import { SummonView } from '../components/SummonView';
import { originalUrl } from '../summon/faces';
import { useStage } from '../components/useStage';
import { Emblem } from '../components/Emblem';
import { layout } from '../logic/panels';
import { useLang } from '../i18n';

// One card: the 1909 original, our card and its meaning. Choosing one expands it.
// Inside a reading (`reading` is set) it summons at once and says what the card means there.
export function CardPage({ id, save, onSave, reading }) {
  const { t, cards, list } = useLang();
  const card = cards[id], before = cards[id - 1], after = cards[id + 1];
  const [chosen, setChosen] = useState({ id, focus: null });
  const focus = chosen.id === id ? chosen.focus : null;
  const setFocus = value => setChosen({ id, focus: value });
  const toggle = value => setFocus(focus === value ? null : value);

  const stage = useStage(reading?.room), words = useRef(null);
  const [textHeight, setTextHeight] = useState();
  useEffect(() => {
    if (!globalThis.ResizeObserver) return;
    const watch = new ResizeObserver(() => words.current && setTextHeight(words.current.offsetHeight));
    watch.observe(words.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const escape = e => e.key === 'Escape' && setChosen(c => ({ ...c, focus: null }));
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);

  const boxes = stage.wide ? layout(focus, stage.width, stage.height, textHeight) : null;
  const place = key => boxes && { transform: `translate(${boxes[key].x}px, ${boxes[key].y}px) scale(${boxes[key].scale})` };
  const sign = signOf(id), suit = card.suit && chapterOf(card), road = cards.filter(c => c.suit === card.suit), kind = { sign: 'Star sign', planet: 'Planet', element: 'Element' }[sign.kind];
  // The Fool is numbered zero: he is the traveller, and the road of numbered cards starts after him
  const nth = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first'][id - 1];
  const Title = reading ? 'h2' : 'h1', Frame = reading ? 'div' : 'main';
  const more = (title, body) => <details><summary>{title}</summary>{body}</details>;

  return (
    <>
    <Frame className={boxes ? 'card-page wide' : 'card-page'} data-suit={card.suit ?? 'major'} data-focus={focus ?? 'none'}
      style={boxes && { width: stage.width, height: stage.height }}
      onClick={e => e.target === e.currentTarget && setFocus(null)}>
      <figure className="panel reference" style={place('original')}>
        <button type="button" aria-expanded={focus === 'original'} onClick={() => toggle('original')}>
          <img src={originalUrl(id)} alt={t('1909 original of {card}', { card: card.name })} />
        </button>
        <figcaption>{t('The 1909 original,')}<br />{t('drawn by Pamela Colman Smith')}</figcaption>
      </figure>
      <SummonView card={card} settings={save.settings} onSettings={settings => onSave({ ...save, settings })}
        style={place('card')} autoPlay={!!reading} onFinished={reading?.onFinished} onTap={started => (started ? setFocus('card') : toggle('card'))} />
      <article className="panel book" style={boxes && { ...place('text'), maxHeight: boxes.text.maxHeight }} onClick={() => setFocus('text')}>
        <div ref={words}>
          {reading?.above}
          <Title className="card-name">{card.numeral && <span className="numeral">{card.numeral}</span>} {card.name}</Title>
          {suit ? <p className="nth">{t('Suit of {suit}: {words}', { suit: t(suit.name), words: list(card.keywords).toLowerCase() })}</p> : <p className="nth">{t(nth ? 'The {nth} card: {words}' : 'The traveller: {words}', { nth, n: id, words: list(card.keywords).toLowerCase() })}</p>}
          <p className="sign">{sign.kind === 'decan' ? t('{planet} in {sign}', { planet: t(sign.name), sign: t(sign.sign) }) : t('{kind}: {sign}', { kind: t(kind), sign: t(sign.name) })}</p>
          {/* the shortcut readers use: what the suit is about, and what the number does to it */}
          {suit && <p className="recipe"><span><Emblem of={suit.key} />{t(suit.name)}<small>{t(suit.gist)}</small></span><b>+</b><span>{t(RANK_WORDS[card.rank - 1][0])}<small>{t(RANK_WORDS[card.rank - 1][1])}</small></span></p>}
          {reading?.says}
          {reading && <h3>{t('About this card')}</h3>}
          {(!reading || reading.turned) && <p className="short">{card.short}</p>}  {/* upright, the reading has just said it */}
          <p>{card.upright}</p>
          <p className="journey">{card.journey}</p>
          {more(t('Reversed'), <><p className="keywords">{list(card.reversed.keywords)}</p><p>{card.reversed.short}</p><p>{card.reversed.text}</p></>)}
          {more(t('Symbols'), <dl>{card.symbols.map(s => <div key={s.thing}><dt>{s.thing}</dt><dd>{s.means}</dd></div>)}</dl>)}
          {more(t('Love'), <p>{card.love}</p>)}
          {more(t('Work'), <p>{card.work}</p>)}
          {more(t('Money'), <p>{card.money}</p>)}
          {!reading && (
            <div className="neighbours">
              {before ? <a href={`#/card/${before.id}`}><small>{t('Previous')}</small>{before.name}</a> : <span />}
              {after && <a href={`#/card/${after.id}`}><small>{t('Next')}</small>{after.name}</a>}
            </div>
          )}
        </div>
      </article>
    </Frame>
    {/* how far along its road this card is: the Fool's for the Major Arcana, its suit's for the others */}
    {!reading && (
      <div className="road" aria-hidden="true">
        <span>{road[0].name}</span>
        <ol>{road.map(c => <li key={c.id} className={c.id === id ? 'here' : c.id < id ? 'walked' : undefined} />)}</ol>
        <span>{road.at(-1).name}</span>
      </div>
    )}
    </>
  );
}
