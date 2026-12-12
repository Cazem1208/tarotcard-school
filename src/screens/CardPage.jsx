import { useEffect, useRef, useState } from 'react';
import { CARDS } from '../data/cards';
import { SummonView } from '../components/SummonView';
import { originalUrl } from '../summon/faces';
import { useStage } from '../components/useStage';
import { layout } from '../logic/panels';

// One card: the 1909 original, our card and its meaning. Choosing one expands it.
export function CardPage({ id, save, onSave }) {
  const card = CARDS[id], before = CARDS[id - 1], after = CARDS[id + 1];
  const [chosen, setChosen] = useState({ id, focus: null });
  const focus = chosen.id === id ? chosen.focus : null;
  const setFocus = value => setChosen({ id, focus: value });
  const toggle = value => setFocus(focus === value ? null : value);

  const stage = useStage(), words = useRef(null);
  const [textHeight, setTextHeight] = useState();
  useEffect(() => {
    if (!globalThis.ResizeObserver) return;
    const watch = new ResizeObserver(() => setTextHeight(words.current.offsetHeight));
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
  const more = (title, body) => <details><summary>{title}</summary>{body}</details>;

  return (
    <main className={boxes ? 'card-page wide' : 'card-page'} data-focus={focus ?? 'none'}
      style={boxes && { width: stage.width, height: stage.height }}
      onClick={e => e.target === e.currentTarget && setFocus(null)}>
      <figure className="panel reference" style={place('original')}>
        <button type="button" aria-expanded={focus === 'original'} onClick={() => toggle('original')}>
          <img src={originalUrl(id)} alt={`1909 original of ${card.name}`} />
        </button>
        <figcaption>1909 original, by Pamela Colman Smith</figcaption>
      </figure>
      <SummonView card={card} settings={save.settings} onSettings={settings => onSave({ ...save, settings })}
        style={place('card')} onTap={started => (started ? setFocus('card') : toggle('card'))} />
      <article className="panel" style={boxes && { ...place('text'), maxHeight: boxes.text.maxHeight }} onClick={() => setFocus('text')}>
        <div ref={words}>
          <h1>{`${card.numeral} ${card.name}`}</h1>
          <p className="keywords">{card.keywords.join(', ')}</p>
          <p className="short">{card.short}</p>
          <p>{card.upright}</p>
          <p className="journey">{card.journey}</p>
          {more('Reversed', <><p className="keywords">{card.reversed.keywords.join(', ')}</p><p>{card.reversed.short}</p><p>{card.reversed.text}</p></>)}
          {more('Symbols', <dl>{card.symbols.map(s => <div key={s.thing}><dt>{s.thing}</dt><dd>{s.means}</dd></div>)}</dl>)}
          {more('Love', <p>{card.love}</p>)}
          {more('Work', <p>{card.work}</p>)}
          {more('Money', <p>{card.money}</p>)}
          <div className="neighbours">
            {before ? <a href={`#/card/${before.id}`}>{`Previous: ${before.name}`}</a> : <span />}
            {after && <a href={`#/card/${after.id}`}>{`Next: ${after.name}`}</a>}
          </div>
        </div>
      </article>
    </main>
  );
}
