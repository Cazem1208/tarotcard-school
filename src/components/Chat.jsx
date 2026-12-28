import { useEffect, useReducer, useRef, useState } from 'react';
import { ask } from '../logic/chat';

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
export function suggestions({ cards, topic }) {
  const middle = cards[Math.min(1, cards.length - 1)];
  const flipped = cards.find(c => c.reversed);
  const list = [
    flipped && `Why does ${flipped.name} being reversed matter here?`,
    `What does ${middle.name} mean for me in the ${middle.position.toLowerCase()} place?`,
    cards.length > 1 ? 'How do these cards connect to each other?' : `How does ${cards[0].name} fit my ${topic.toLowerCase()} question?`,
    'What is one thing I can do with this reading?',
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
  return body.slice(0, shown).split(/\n+/).map((p, i) => <p key={i}>{p}</p>);
}

// `store` outlives the screen, so leaving to look at a card and coming back does not ask the stars again
export function Chat({ reading, signature, store, url, fetchImpl, online = typeof location === 'undefined' || /^https?:$/.test(location.protocol) }) {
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
    if (!store.inflight && !store.messages.length && !store.error) request([]);
    return () => { store.fresh = -1; /* an answer she has already seen does not type itself out again */ if (store.notify === rerender) store.notify = null; };
  }, []);
  useEffect(() => { log.current?.scrollTo?.({ top: log.current.scrollHeight }); });

  if (!url) return null;
  if (!online) {
    return (
      <section className="chat" aria-label="Ask about your reading">
        <h2>Talk about your reading</h2>
        <p className="chat-note">The chat only works in the online version of the game. The written reading above is still yours.</p>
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
    <section className="chat" aria-label="Ask about your reading">
      <h2>Talk about your reading</h2>
      <div className="chat-log" ref={log} role="log" aria-live="polite">
        {messages.map((m, i) => (m.role === 'assistant'
          ? <div className="said stars" key={i}><Said text={m.content} animate={store.fresh === i} /></div>
          : <p className="said you" key={i}>{m.content}</p>))}
        {inflight && <p className="chat-wait" role="status">{messages.length ? 'Thinking…' : 'Reading your cards…'}</p>}
      </div>
      {error === 'limit' && <p className="chat-note">You have used today's messages. The written reading above is still yours.</p>}
      {error === 'refused' && <p className="chat-note">The chat is not available from this address. The written reading above is still yours.</p>}
      {(error === 'busy' || error === 'offline') && (
        <p className="chat-note">The stars are quiet right now. Try again in a little while.{' '}
          <button type="button" onClick={() => request(messages)}>Try again</button></p>
      )}
      {!error && (
        <>
          <form onSubmit={e => { e.preventDefault(); send(draft); }}>
            <input aria-label="Your question" value={draft} maxLength={MAX} disabled={inflight} placeholder="Ask about a card or your reading" onChange={e => setDraft(e.target.value)} />
            <button type="submit" className="primary" disabled={inflight}>Send</button>
          </form>
          {!inflight && messages.length > 0 && (
            <div className="chat-tips">{suggestions(reading).map(s => <button type="button" key={s} onClick={() => send(s)}>{s}</button>)}</div>
          )}
        </>
      )}
      {left !== null && <p className="chat-left">{left === 1 ? '1 left today' : `${left} left today`}</p>}
    </section>
  );
}
