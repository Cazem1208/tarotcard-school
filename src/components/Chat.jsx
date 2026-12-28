import { useEffect, useReducer, useRef, useState } from 'react';
import { ask } from '../logic/chat';
import { VOICES, useLang } from '../i18n';

const MAX = 600;
// the AI writes light markdown; the chat shows plain lines
const clean = text => text
  .replace(/\*\*|__/g, '')
  .replace(/^#+\s*/gm, '')
  .replace(/^[ \t]*[*-][ \t]+/gm, '• ')
  .replace(/\*(\S(?:[^*\n]*\S)?)\*/g, '$1')
  .replace(/[ \t]+$/gm, '')
  .trim();
const calm = () => typeof window === 'undefined' || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// three questions she might want to ask, built from her own cards
export function suggestions({ cards, topic }, { t } = VOICES.en) {
  const middle = cards[Math.min(1, cards.length - 1)];
  const flipped = cards.find(c => c.reversed);
  const list = [
    flipped && t('Why does {card} being reversed matter here?', { card: flipped.name }),
    cards.length === 1 ? t('What does {card} mean for me?', { card: middle.name }) : t('What does {card} mean for me in the {place} place?', { card: middle.name, place: middle.position.toLowerCase() }),
    cards.length > 1 ? t('How do these cards connect to each other?') : t('How does {card} fit my {topic} question?', { card: cards[0].name, topic: topic.toLowerCase() }),
    t('What is one thing I can do with this reading?'),
  ].filter(Boolean);
  return [...new Set(list)].slice(0, 3);
}

// the newest answer is revealed a few letters at a time, unless she prefers calm
function Said({ text, animate }) {
  const body = clean(text);
  const [shown, setShown] = useState(animate && !calm() ? 0 : body.length);
  useEffect(() => {
    if (shown >= body.length) return undefined;
    let at = shown;
    const t = setInterval(() => { at = Math.min(body.length, at + 4); setShown(at); if (at >= body.length) clearInterval(t); }, 20);
    return () => clearInterval(t);
  }, [body]);
  // the letters still to come already take up their room, so the page does not move while she reads
  let from = 0;
  return body.split(/\n+/).map((p, i) => {
    const cut = Math.max(0, Math.min(p.length, shown - from)); from += p.length + 1;
    return <p key={i}>{p.slice(0, cut)}{cut < p.length && <span className="unsaid" aria-hidden="true">{p.slice(cut)}</span>}</p>;
  });
}

// The AI only reads when she asks it to: with the button here, or with `start` when she pressed the one beside her cards.
// `store` outlives the screen, so leaving to look at a card and coming back does not ask the stars again
export function Chat({ reading, signature, store, url, fetchImpl, start = false, children, online = typeof location === 'undefined' || /^https?:$/.test(location.protocol) }) {
  const voice = useLang(), { t } = voice;
  const [, rerender] = useReducer(n => n + 1, 0);
  const [draft, setDraft] = useState('');
  const log = useRef(null);
  if (store.signature !== signature) {
    Object.keys(store).forEach(k => delete store[k]);
    Object.assign(store, { signature, messages: [], left: null, error: null, inflight: false, fresh: -1, notify: null });
  }

  function request(messages) {
    const mine = signature;
    store.messages = messages; store.error = null; store.inflight = true;
    ask(url, reading, messages, fetchImpl).then(
      ({ text, left }) => {
        if (store.signature !== mine) return;
        store.messages = [...messages, { role: 'assistant', content: text }]; store.left = left;
        store.fresh = store.notify ? store.messages.length - 1 : -1;
      },
      err => { if (store.signature === mine) store.error = err.kind ?? 'busy'; },
    ).then(() => { if (store.signature === mine) { store.inflight = false; store.notify?.(); } });
    rerender();
  }

  useEffect(() => {
    if (!url || !online) return undefined;
    store.notify = rerender;
    return () => { store.fresh = -1; /* an answer she has already seen does not type itself out again */ if (store.notify === rerender) store.notify = null; };
  }, []);
  const unasked = () => !store.inflight && !store.messages.length && !store.error, waiting = unasked();
  useEffect(() => { if (start && url && online && unasked()) request([]); }, [start]);
  // a new answer is shown from its first line; anything else (her question, the waiting line) from the bottom
  useEffect(() => {
    const box = log.current, last = box?.lastElementChild;
    if (last) box.scrollTo?.({ top: last.classList.contains('stars') ? last.offsetTop - box.offsetTop : box.scrollHeight, behavior: calm() ? 'auto' : 'smooth' });
  }, [store.messages.length, store.inflight]);

  if (!url) return null;
  if (!online) {
    return (
      <section className="chat" aria-label={t('Ask about your reading')}>
        <h2>{t('AI reading')}</h2>
        <p className="chat-note">{t('The chat only works in the online version of the game. The written reading above is still yours.')}</p>
      </section>
    );
  }
  const { messages, error, inflight, left } = store;
  const send = text => {
    const said = text.trim().slice(0, MAX);
    if (!said || inflight || error) return;
    setDraft('');
    request([...messages, { role: 'user', content: said }]);
  };

  return (
    <section className="chat" aria-label={t('Ask about your reading')}>
      <h2>{t('AI reading')}</h2>
      <p className="chat-asked">{reading.question || reading.topic}</p>
      {children}
      {waiting && !start && (
        <div className="chat-start">
          <p>{t('The AI answers your question with the cards you drew.')}</p>
          <button type="button" className="primary" onClick={() => request([])}>{t('AI reading')}</button>
        </div>
      )}
      <div className="chat-log" ref={log} role="log" aria-live="polite">
        {messages.map((m, i) => (m.role === 'assistant'
          ? <div className="said stars" key={i}><Said text={m.content} animate={store.fresh === i} /></div>
          : <p className="said you" key={i}>{m.content}</p>))}
        {inflight && <p className="chat-wait" role="status">{messages.length ? t('Thinking…') : t('Reading your cards…')}</p>}
      </div>
      {error === 'limit' && <p className="chat-note">{t('You have used today\'s messages. The written reading above is still yours.')}</p>}
      {error === 'refused' && <p className="chat-note">{t('The chat is not available from this address. The written reading above is still yours.')}</p>}
      {(error === 'busy' || error === 'offline') && (
        <p className="chat-note">{t('The stars are quiet right now. Try again in a little while.')}{' '}
          <button type="button" onClick={() => request(messages)}>{t('Try again')}</button></p>
      )}
      {!error && !waiting && (
        <>
          <form onSubmit={e => { e.preventDefault(); send(draft); }}>
            <input aria-label={t('Your question')} value={draft} maxLength={MAX} disabled={inflight} placeholder={t('Ask about a card or your reading')} onChange={e => setDraft(e.target.value)} />
            <button type="submit" className="primary" disabled={inflight}>{t('Send')}</button>
          </form>
          {!inflight && messages.length > 0 && (
            <div className="chat-tips">{suggestions(reading, voice).map(s => <button type="button" key={s} onClick={() => send(s)}>{s}</button>)}</div>
          )}
        </>
      )}
      {left !== null && <p className="chat-left">{t('{n} left today', { n: left })}</p>}
    </section>
  );
}
