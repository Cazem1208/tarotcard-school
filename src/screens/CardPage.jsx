import { useEffect, useRef, useState } from 'react';
import { CARDS } from '../data/cards';
import { signOf } from '../data/astro';
import { SummonView } from '../components/SummonView';
import { originalUrl } from '../summon/faces';
import { useStage } from '../components/useStage';
import { layout } from '../logic/panels';

// One card: the 1909 original, our card and its meaning. Choosing one expands it.
// Inside a reading (`reading` is set) it summons at once and says what the card means there.
export function CardPage({ id, save, onSave, reading }) {
  const card = CARDS[id], before = CARDS[id - 1], after = CARDS[id + 1];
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
  const sign = signOf(id), kind = { sign: 'Star sign', planet: 'Planet', element: 'Element' }[sign.kind];
  // The Fool is numbered zero: he is the traveller, and the road of numbered cards starts after him
  const nth = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first'][id - 1];
  const Title = reading ? 'h2' : 'h1', Frame = reading ? 'div' : 'main';
  const more = (title, body) => <details><summary>{title}</summary>{body}</details>;

  return (
    <>
    <Frame className={boxes ? 'card-page wide' : 'card-page'} data-focus={focus ?? 'none'}
      style={boxes && { width: stage.width, height: stage.height }}
      onClick={e => e.target === e.currentTarget && setFocus(null)}>
      <figure className={reading?.turned ? 'panel reference reversed' : 'panel reference'} style={place('original')}>
        <button type="button" aria-expanded={focus === 'original'} onClick={() => toggle('original')}>
          <img src={originalUrl(id)} alt={`1909 original of ${card.name}`} />
        </button>
        <figcaption>The 1909 original,<br />drawn by Pamela Colman Smith</figcaption>
      </figure>
      <SummonView card={card} settings={save.settings} onSettings={settings => onSave({ ...save, settings })}
        style={place('card')} autoPlay={!!reading} onFinished={reading?.onFinished} onTap={started => (started ? setFocus('card') : toggle('card'))} />
      <article className="panel book" style={boxes && { ...place('text'), maxHeight: boxes.text.maxHeight }} onClick={() => setFocus('text')}>
        <div ref={words}>
          {reading?.above}
          <Title className="card-name"><span className="numeral">{card.numeral}</span> {card.name}</Title>
          <p className="nth">{`${nth ? `The ${nth} card` : 'The traveller'}: ${card.keywords.join(', ').toLowerCase()}`}</p>
          <p className="sign">{`${kind}: ${sign.name}`}</p>
          {reading?.says}
          {reading && <h3>About this card</h3>}
          {(!reading || reading.turned) && <p className="short">{card.short}</p>}  {/* upright, the reading has just said it */}
          <p>{card.upright}</p>
          <p className="journey">{card.journey}</p>
          {more('Reversed', <><p className="keywords">{card.reversed.keywords.join(', ')}</p><p>{card.reversed.short}</p><p>{card.reversed.text}</p></>)}
          {more('Symbols', <dl>{card.symbols.map(s => <div key={s.thing}><dt>{s.thing}</dt><dd>{s.means}</dd></div>)}</dl>)}
          {more('Love', <p>{card.love}</p>)}
          {more('Work', <p>{card.work}</p>)}
          {more('Money', <p>{card.money}</p>)}
          {!reading && (
            <div className="neighbours">
              {before ? <a href={`#/card/${before.id}`}><small>Previous</small>{before.name}</a> : <span />}
              {after && <a href={`#/card/${after.id}`}><small>Next</small>{after.name}</a>}
            </div>
          )}
        </div>
      </article>
    </Frame>
    {/* how far along the Fool's road this card is */}
    {!reading && (
      <div className="road" aria-hidden="true">
        <span>The Fool</span>
        <ol>{CARDS.map(c => <li key={c.id} className={c.id === id ? 'here' : c.id < id ? 'walked' : undefined} />)}</ol>
        <span>The World</span>
      </div>
    )}
    </>
  );
}
