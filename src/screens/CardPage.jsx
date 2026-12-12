import { CARDS } from '../data/cards';
import { SummonView } from '../components/SummonView';
import { Original } from '../components/Original';

export function CardPage({ id, save, onSave }) {
  const card = CARDS[id], before = CARDS[id - 1], after = CARDS[id + 1];
  const more = (title, body) => <details><summary>{title}</summary>{body}</details>;
  return (
    <main className="card-page">
      <SummonView card={card} settings={save.settings} onSettings={settings => onSave({ ...save, settings })} />
      <Original cardId={id} />
      <article>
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
      </article>
    </main>
  );
}
