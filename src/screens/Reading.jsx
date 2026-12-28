import { useEffect, useRef, useState } from 'react';
import { TOPICS, spreadsFor, shuffle, cut, meaning, answer, story } from '../logic/reading';
import { createSound } from '../summon/sound';
import { useTrack } from '../components/useTrack';
import { TABLE_TRACK } from '../data/tracks';
import { useLang } from '../i18n';
import { Face } from '../components/Face';
import { Back } from '../components/Back';
import { Emblem } from '../components/Emblem';
import { CHAPTERS } from '../data/suits';
import { CardPage } from './CardPage';
import { Chat } from '../components/Chat';
import { CHAT_URL } from '../config';
import { readingPayload } from '../logic/chat';
import { addEntry, setNote } from '../logic/journal';

// What a reader looks for first when the whole deck is used: one suit showing up again and again, or many big cards.
function suitNote(drawn, cards, t) {
  if (drawn.length < 3) return null;
  const count = {};
  for (const d of drawn) { const key = cards[d.id].suit ?? 'major'; count[key] = (count[key] ?? 0) + 1; }
  const [key, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0], part = CHAPTERS.find(c => c.key === key);
  if (n < 2 || n * 2 < drawn.length) return null;
  return <p className="pattern"><Emblem of={key} /><span>{key === 'major' ? t('{n} of these cards are Major Arcana: this is about something big.', { n }) : t('{n} of these cards are {suit}, so look at {gist}.', { n, suit: t(part.name), gist: t(part.gist) })}</span></p>;
}

// `memory` outlives the screen, so a reading is still on the table after looking a card up
export function Reading({ save, onSave, rng = Math.random, memory = {}, chatUrl = CHAT_URL, chatFetch }) {
  const voice = useLang(), { t, cards, list } = voice;
  const [kept] = useState(() => memory.reading ?? {});
  const [chatStore] = useState(() => (memory.chat ??= {})); // outlives the screen, like the reading itself
  const [step, setStep] = useState(kept.step ?? 'topic');
  const [topic, setTopic] = useState(kept.topic ?? null);
  const [question, setQuestion] = useState(kept.question ?? '');
  const [spreadKey, setSpreadKey] = useState(kept.spreadKey ?? 'time');
  const [reversals, setReversals] = useState(kept.reversals ?? true);
  const [majorOnly, setMajorOnly] = useState(kept.majorOnly ?? false); // the full 78, or only the 22 big cards
  const [entry, setEntry] = useState(kept.entry ?? null); // this reading's page in the journal
  const [asked, setAsked] = useState(kept.asked ?? false); // she pressed the AI reading button for these cards
  const [deck, setDeck] = useState(kept.deck ?? []);
  const [taken, setTaken] = useState(kept.taken ?? []); // places in the deck, in the order they were drawn
  const [turned, setTurned] = useState(kept.turned ?? []);
  const [looking, setLooking] = useState(kept.looking ?? null);
  const [mixing, setMixing] = useState(0); // counts shuffles, so each one animates
  const [round, setRound] = useState(kept.round ?? 0); // counts shuffles, so the same cards drawn again are a new reading
  const [busy, setBusy] = useState(false);
  const [auto, setAuto] = useState(false); // turning the cards one after another
  const [run, setRun] = useState(0); // counts those turns, so each one plays from the start
  const stage = useRef(null), told = useRef(null), ai = useRef(null);

  const muted = save.settings.mute;
  const sound = useRef(null), timers = useRef(new Set());
  const later = (ms, f) => { const t = setTimeout(() => { timers.current.delete(t); f(); }, ms); timers.current.add(t); };
  const hear = (...args) => sound.current?.play(...args);
  useEffect(() => {
    sound.current = createSound();
    const waiting = timers.current;
    return () => { waiting.forEach(clearTimeout); sound.current.dispose(); };
  }, []);

  const chosen = spreadsFor(topic?.key).find(s => s.key === spreadKey) ?? spreadsFor(topic?.key)[0];
  const needed = chosen.positions.length;
  const drawn = taken.map(i => deck[i]);
  const done = step === 'read' && turned.length === needed;
  const chatKey = done ? [round, topic.key, chosen.key, question, ...drawn.map(d => d.id + (d.reversed ? 'r' : ''))].join('|') : '';
  const open = step === 'read' && looking !== null;
  // the table's tune hushes while a card is showing, so only the card is heard
  useEffect(() => { sound.current.setMuted(muted || open); }, [muted, open]);
  useTrack(TABLE_TRACK, muted, open);
  useEffect(() => { if (open) stage.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' }); }, [looking, open]);
  useEffect(() => { memory.reading = { step, topic, question, spreadKey, reversals, deck, taken, turned, looking, round, majorOnly, entry, asked }; });
  // a finished reading is written into the journal by itself, once
  useEffect(() => {
    if (!done || entry) return;
    const at = Date.now();
    setEntry(at);
    onSave({ ...save, journal: addEntry(save.journal, { at, topic: topic.key, question, spread: chosen.key, cards: drawn.map(({ id, reversed }) => ({ id, reversed: !!reversed })) }) });
  }, [done, entry]);
  // the last card may have been drawn just as the screen was left
  useEffect(() => { if (step === 'draw' && taken.length === needed) later(700, () => setStep('read')); }, [step, taken.length, needed]);

  const pickTopic = next => { hear('flip'); setTopic(next); setQuestion(next.questions[0]); setSpreadKey(next.key === 'today' ? 'one' : 'time'); setStep('ask'); };
  function mix() {
    hear('shuffle');
    setDeck(shuffle(rng, reversals || chosen.key === 'yesno', majorOnly)); setEntry(null); setAsked(false);
    setMixing(n => n + 1); setRound(n => n + 1); setBusy(true); setStep('shuffle');
    later(1300, () => setBusy(false));
  }
  const cutAt = pile => { hear('flip'); setDeck(d => cut(d, pile)); setStep('draw'); };
  function draw(i) {
    if (taken.length >= needed) return;
    hear('whoosh');
    const next = [...taken, i];
    setTaken(next);
  }
  // Turning a card summons it. Only one is ever on the stage, so the one before falls silent.
  function show(i) {
    if (!turned.includes(i)) { hear('flip'); setTurned(up => (up.includes(i) ? up : [...up, i])); }
    setLooking(i);
  }
  const turn = i => { setAuto(false); show(i); };
  const turnAll = () => { setRun(n => n + 1); setAuto(true); show(0); };
  // She can go straight from drawing to the AI: any card still face down is turned over without its show.
  function askAI() {
    if (!done) hear('flip');
    setAuto(false); setTurned(chosen.positions.map((_, i) => i)); setLooking(null); setAsked(true);
    later(80, () => ai.current?.scrollIntoView?.({ behavior: 'smooth' }));
  }
  function finished() {
    if (!auto) return;
    if (looking < needed - 1) show(looking + 1);
    else setAuto(false);
  }
  function again() {
    hear('flip');
    timers.current.forEach(clearTimeout); timers.current.clear(); // nothing from the old reading may still arrive
    setStep('topic'); setTopic(null); setDeck([]); setTaken([]); setTurned([]); setLooking(null); setBusy(false); setAuto(false); setEntry(null); setAsked(false);
  }

  const page = (save.journal ?? []).find(e => e.at === entry);
  const shown = open && turned.includes(looking) ? drawn[looking] : null;
  const says = shown && meaning(shown, topic.key, cards);
  const place = shown && chosen.positions[looking];
  // room beside the row of drawn cards, which takes two columns for the Celtic Cross
  const room = { side: needed > 3 ? 190 : 140, top: 124 };

  return (
    <main className={`reading step-${step}${open ? ' open' : ''}`}>
      <header>
        <h1>{t('Ask the Stars')}</h1>
        <div className="tools">
          <button type="button" aria-pressed={muted} onClick={() => onSave({ ...save, settings: { ...save.settings, mute: !muted } })}>{t('Mute')}</button>
          <a href="#/journal">{t('My journal')}</a>
          {step !== 'topic' && <button type="button" onClick={again}>{t('Start again')}</button>}
        </div>
      </header>

      {step === 'topic' && (
        <section className="topics">
          <h2>{t('What is on your mind?')}</h2>
          <div>{TOPICS.map(one => <button key={one.key} type="button" onClick={() => pickTopic(one)}><strong>{t(one.name)}</strong><span>{t(one.hint)}</span></button>)}</div>
          <p className="note">{t('Readers start with one clear topic. Then the whole deck of 78 is shuffled for you.')}</p>
        </section>
      )}

      {step === 'ask' && (
        <section className="ask book">
          <div>
          <h2>{t('{topic}: hold one question in mind', { topic: t(topic.name) })}</h2>
          <div className="questions">
            {topic.questions.map(q => <button key={q} type="button" aria-pressed={question === q} onClick={() => setQuestion(q)}>{t(q)}</button>)}
          </div>
          <label className="own">{t('Or write your own')}
            <input type="text" maxLength="140" placeholder={t('Open questions work best: what, how')} value={topic.questions.includes(question) ? '' : question} onChange={e => setQuestion(e.target.value)} />
          </label>
          </div>
          <div>
          <h2>{t('Choose your spread')}</h2>
          <div className="spreads">
            {spreadsFor(topic.key).map(s => <button key={s.key} type="button" aria-pressed={chosen.key === s.key} onClick={() => setSpreadKey(s.key)}><strong>{t(s.name)}</strong><span>{t(s.about)}</span></button>)}
          </div>
          <div className="which" role="group" aria-label={t('Which cards')}>
            <button type="button" aria-pressed={!majorOnly} onClick={() => setMajorOnly(false)}><strong>{t('All 78 cards')}</strong><span>{t('Everyday life and the big themes')}</span></button>
            <button type="button" aria-pressed={majorOnly} onClick={() => setMajorOnly(true)}><strong>{t('Only the 22 Major Arcana')}</strong><span>{t('Easier while you are learning')}</span></button>
          </div>
          <label className="check"><input type="checkbox" checked={reversals || chosen.key === 'yesno'} disabled={chosen.key === 'yesno'} onChange={e => setReversals(e.target.checked)} /> {t('Use reversed cards, which change the meaning')}</label>
          <button type="button" className="primary" onClick={mix}>{t('Shuffle the deck')}</button>
          </div>
        </section>
      )}

      {(step === 'shuffle' || step === 'cut' || step === 'draw') && <p className="asked">{t(question)}</p>}

      {step === 'shuffle' && (
        <section className="ritual">
          <div key={mixing} className="riffle" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <span key={i} style={{ '--i': i }}><Back /></span>)}</div>
          <p>{t('Think about your question while the cards mix. Shuffle until it feels right.')}</p>
          <div className="row">
            <button type="button" disabled={busy} onClick={mix}>{t('Shuffle again')}</button>
            {!busy && <button type="button" className="primary" onClick={() => { hear('flip'); setStep('cut'); }}>{t('Cut the deck')}</button>}
          </div>
        </section>
      )}

      {step === 'cut' && (
        <section className="ritual">
          <div className="piles">
            {[0, 1, 2].map(i => <button key={i} type="button" onClick={() => cutAt(i)}><span><Back /><Back /><Back /></span>{t('Pile {n}', { n: i + 1 })}</button>)}
          </div>
          <p>{t('The deck is cut in three. Choose the pile that draws you, and it goes on top.')}</p>
        </section>
      )}

      {(step === 'draw' || step === 'read') && (
        <div className="board">
          <div className="rail">
            <ol className={`spot ${chosen.key}`}>
              {chosen.positions.map((p, i) => (
                <li key={p.title} className={`p${i}`}>
                  {i >= taken.length ? <span className="empty">{i + 1}</span> : (
                    <button type="button" className={`draw-in${turned.includes(i) ? ' up' : ''}`} aria-label={!turned.includes(i) ? t('Turn over {place}', { place: t(p.title) }) : t(drawn[i].reversed ? '{place}: {card}, reversed' : '{place}: {card}', { place: t(p.title), card: cards[drawn[i].id].name })}
                      aria-pressed={looking === i} disabled={step !== 'read'} onClick={() => turn(i)}>
                      <span className="flip">
                        <span className="under"><Back /></span>
                        <span className="over">{turned.includes(i) && <><Face id={drawn[i].id} />{drawn[i].reversed && <span className="rev">{t('reversed')}</span>}</>}</span>
                      </span>
                    </button>
                  )}
                  <span className="where">{t(p.title)}</span>
                </li>
              ))}
            </ol>
            {open && (
              <div className="run">
                {auto
                  ? <><p role="status">{t('Card {n} of {total}', { n: looking + 1, total: needed })}</p><button type="button" onClick={() => setAuto(false)}>{t('Stop here')}</button></>
                  : <button type="button" onClick={turnAll}>{done ? t('Play all again') : t('Turn all the cards')}</button>}
                {chatUrl && <button type="button" className="primary" onClick={askAI}>{t('AI reading')}</button>}
                {done && <button type="button" onClick={() => told.current?.scrollIntoView?.({ behavior: 'smooth' })}>{t('Whole reading')}</button>}
              </div>
            )}
          </div>

          {step === 'draw' && (
            <section className="pick">
              <p role="status">{t(needed === 1 ? 'Draw {n} card. {left} left.' : 'Draw {n} cards. {left} left.', { n: needed, left: needed - taken.length })}</p>
              <div className={deck.length > 30 ? 'hand full' : 'hand'} style={{ '--n': deck.length }}>
                {deck.map((c, i) => !taken.includes(i) && taken.length < needed && (
                  <button key={c.id} type="button" style={{ '--i': i - (deck.length - 1) / 2 }} aria-label={t('Draw card {n}', { n: i + 1 })} onClick={() => draw(i)}><Back /></button>
                ))}
              </div>
            </section>
          )}

          {step === 'read' && !open && (
            <aside className="book pages">
              {chatUrl && (
                <div className="ai-first">
                  <button type="button" className="primary" onClick={askAI}>{t('AI reading')}</button>
                  <p>{t('The AI answers your question with the cards you drew.')}</p>
                </div>
              )}
              <button type="button" className={chatUrl ? 'second' : 'primary'} onClick={turnAll}>{done ? t('Play all again') : t('Turn all the cards')}</button>
              <p>{done ? t('Tap a card to summon it.') : t('Tap a card to turn it over and summon it. Take them one at a time, left to right.')}</p>
            </aside>
          )}

          {shown && (
            <div className="stage" ref={stage}>
              <CardPage key={`${looking}-${run}`} id={shown.id} save={save} onSave={onSave} reading={{
                room, turned: shown.reversed, onFinished: finished,
                above: <p className="asks">{t('{place}: {asks}', { place: t(place.title), asks: t(place.asks).toLowerCase() })}</p>,
                says: (
                  <div className="for-you">
                    {shown.reversed && <p className="upside">{t('This card came up reversed.')}</p>}
                    {chosen.key === 'yesno' && <p className="verdict">{t(answer(shown))}</p>}
                    <h3>{t('In your reading')}</h3>
                    {shown.reversed && <p className="keywords">{list(says.keywords)}</p>}
                    <p className="short">{says.short}</p>
                    <p>{says.text}</p>
                  </div>
                ),
              }} />
            </div>
          )}
        </div>
      )}

      {done && (
        <section className="told book" ref={told}>
          <h2>{t('Your reading')}</h2>
          {question && <p className="asks">{t(question)}</p>}
          <ul>{story(chosen, drawn, voice).map(line => <li key={line}>{line}</li>)}</ul>
          {!majorOnly && suitNote(drawn, cards, t)}
          <div ref={ai} className="ai"><Chat key={chatKey} reading={readingPayload(topic, question, chosen, drawn, voice)} signature={chatKey} store={chatStore} url={chatUrl} fetchImpl={chatFetch} start={asked}>
            <ul className={needed > 3 ? 'ai-cards many' : 'ai-cards'}>{drawn.map((d, i) => <li key={d.id}><Face id={d.id} /><strong>{t(chosen.positions[i].title)}</strong><span>{cards[d.id].name}{d.reversed && <em>{t('reversed')}</em>}</span></li>)}</ul>
          </Chat></div>
          <p>{t('Look at the cards together. What do they have in common, and which one surprised you?')}</p>
          {page && <label className="jot">{t('Write a note for your journal')}<textarea rows="2" maxLength="2000" value={page.note} placeholder={t('What did it say to you? What happened after?')} onChange={e => onSave({ ...save, journal: setNote(save.journal, entry, e.target.value) })} /></label>}
          <p className="note">{t('A reading is a way to think a question through. It does not decide what happens next.')}</p>
        </section>
      )}
    </main>
  );
}
