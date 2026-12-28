import { useState } from 'react';
import { Face } from '../components/Face';
import { TOPICS, SPREADS } from '../logic/reading';
import { setNote, removeEntry } from '../logic/journal';
import { useLang } from '../i18n';

// Every finished reading, with room for a note. It never leaves this device.
export function Journal({ save, onSave }) {
  const { t, cards, lang } = useLang();
  const [asking, setAsking] = useState(null); // the entry she may be about to remove
  const journal = save.journal ?? [], when = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const put = next => onSave({ ...save, journal: next });
  return (
    <main className="journal">
      <h1>{t('My journal')}</h1>
      <p>{t('Your finished readings, kept on this device only. Come back later and see what came true.')}</p>
      {!journal.length && <div className="book empty-page"><p>{t('Nothing here yet. Finish a reading and it will be written down for you.')}</p><a className="primary" href="#/reading">{t('Ask the Stars')}</a></div>}
      <ul>
        {journal.map(e => {
          const topic = TOPICS.find(o => o.key === e.topic), chosen = SPREADS.find(s => s.key === e.spread);
          return (
            <li key={e.at} className="book">
              <p className="when"><time dateTime={new Date(e.at).toISOString()}>{when.format(e.at)}</time><span>{[topic?.name, chosen?.name].filter(Boolean).map(n => <i key={n}>{t(n)}</i>)}</span></p>
              {e.question && <h2>{t(e.question)}</h2>}
              <ol>{e.cards.map((c, i) => (
                <li key={c.id}><a href={`#/card/${c.id}`}><Face id={c.id} /><span>{c.reversed ? t('{card}, reversed', { card: cards[c.id].name }) : cards[c.id].name}</span></a>{chosen && <small>{t(chosen.positions[i]?.title ?? '')}</small>}</li>
              ))}</ol>
              <label>{t('My notes')}<textarea rows="3" maxLength="2000" value={e.note} placeholder={t('What did it say to you? What happened after?')} onChange={x => put(setNote(journal, e.at, x.target.value))} /></label>
              {asking === e.at
                ? <p className="sure" role="alert">{t('Remove this reading for good?')} <button type="button" onClick={() => { setAsking(null); put(removeEntry(journal, e.at)); }}>{t('Remove')}</button><button type="button" onClick={() => setAsking(null)}>{t('Keep it')}</button></p>
                : <button type="button" className="quiet" onClick={() => setAsking(e.at)}>{t('Remove')}</button>}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
