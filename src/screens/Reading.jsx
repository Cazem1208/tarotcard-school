import { useEffect, useRef, useState } from 'react';
import { CARDS } from '../data/cards';
import { TOPICS, spreadsFor, shuffle, cut, meaning, answer, story } from '../logic/reading';
import { createSound } from '../summon/sound';
import { part } from '../summon/audio/score';
import { Face } from '../components/Face';
import { Back } from '../components/Back';
import { CardPage } from './CardPage';
import { Chat } from '../components/Chat';
import { CHAT_URL } from '../config';
import { readingPayload } from '../logic/chat';

// a slow, quiet tune for the table
const MUSIC = {
  bpm: 56, at: .2, cues: [], every: [[3, 7, 'sparkle'], [1, 11, 'wind', .5]],
  parts: [part('pad', .55, 'D3+A3+E4:8 Bb2+F3+D4:8 G2+D3+Bb3:8 A2+E3+C#4:8'),
    part('box', .4, 'A5:2 F5:2 D5:4 F5:2 D5:2 Bb4:4 D5:2 Bb4:2 G4:4 E5:2 C#5:2 A4:4')],
};

// `memory` outlives the screen, so a reading is still on the table after looking a card up
export function Reading({ save, onSave, rng = Math.random, memory = {}, chatUrl = CHAT_URL, chatFetch }) {
  const [kept] = useState(() => memory.reading ?? {});
  const [chatStore] = useState(() => (memory.chat ??= {})); // outlives the screen, like the reading itself
  const [step, setStep] = useState(kept.step ?? 'topic');
  const [topic, setTopic] = useState(kept.topic ?? null);
  const [question, setQuestion] = useState(kept.question ?? '');
  const [spreadKey, setSpreadKey] = useState(kept.spreadKey ?? 'time');
  const [reversals, setReversals] = useState(kept.reversals ?? true);
  const [deck, setDeck] = useState(kept.deck ?? []);
  const [taken, setTaken] = useState(kept.taken ?? []); // places in the deck, in the order they were drawn
  const [turned, setTurned] = useState(kept.turned ?? []);
  const [looking, setLooking] = useState(kept.looking ?? null);
  const [mixing, setMixing] = useState(0); // counts shuffles, so each one animates
  const [round, setRound] = useState(kept.round ?? 0); // counts shuffles, so the same cards drawn again are a new reading
  const [busy, setBusy] = useState(false);
  const [auto, setAuto] = useState(false); // turning the cards one after another
  const [run, setRun] = useState(0); // counts those turns, so each one plays from the start
  const stage = useRef(null), told = useRef(null);

  const muted = save.settings.mute;
  const sound = useRef(null), timers = useRef(new Set()), clock = useRef(null);
  const later = (ms, f) => { const t = setTimeout(() => { timers.current.delete(t); f(); }, ms); timers.current.add(t); };
  const hear = (...args) => sound.current?.play(...args);
  useEffect(() => {
    sound.current = createSound();
    sound.current.load(MUSIC);
    const waiting = timers.current;
    if (kept.step && kept.step !== 'topic') music();
    return () => { waiting.forEach(clearTimeout); clearInterval(clock.current); clock.current = null; sound.current.dispose(); };
  }, []);
  
  // the music can only begin after a tap
  const music = () => {
    if (clock.current) return;
    const began = Date.now();
    sound.current.unlock();
    clock.current = setInterval(() => sound.current.advance((Date.now() - began) / 1000), 200);
  };

  const chosen = spreadsFor(topic?.key).find(s => s.key === spreadKey) ?? spreadsFor(topic?.key)[0];
  const needed = chosen.positions.length;
  const drawn = taken.map(i => deck[i]);
  const done = step === 'read' && turned.length === needed;
  const chatKey = done ? [round, topic.key, chosen.key, question, ...drawn.map(d => d.id + (d.reversed ? 'r' : ''))].join('|') : '';
  const open = step === 'read' && looking !== null;
  // the table's tune hushes while a card is showing, so only the card is heard
  useEffect(() => { sound.current.setMuted(muted || open); }, [muted, open]);
  useEffect(() => { if (open) stage.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' }); }, [looking, open]);
  useEffect(() => { memory.reading = { step, topic, question, spreadKey, reversals, deck, taken, turned, looking, round }; });
  // the last card may have been drawn just as the screen was left
  useEffect(() => { if (step === 'draw' && taken.length === needed) later(700, () => setStep('read')); }, [step, taken.length, needed]);

  const pickTopic = t => { music(); hear('flip'); setTopic(t); setQuestion(t.questions[0]); setSpreadKey(t.key === 'today' ? 'one' : 'time'); setStep('ask'); };
  function mix() {
    music(); hear('shuffle');
    setDeck(shuffle(rng, reversals || chosen.key === 'yesno'));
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
    if (!turned.includes(i)) { hear('flip'); setTurned(t => (t.includes(i) ? t : [...t, i])); }
    setLooking(i);
  }
  const turn = i => { setAuto(false); show(i); };
  const turnAll = () => { setRun(n => n + 1); setAuto(true); show(0); };
  function finished() {
    if (!auto) return;
    if (looking < needed - 1) show(looking + 1);
    else setAuto(false);
  }
  function again() {
    hear('flip');
    timers.current.forEach(clearTimeout); timers.current.clear(); // nothing from the old reading may still arrive
    setStep('topic'); setTopic(null); setDeck([]); setTaken([]); setTurned([]); setLooking(null); setBusy(false); setAuto(false);
  }

  const shown = open && turned.includes(looking) ? drawn[looking] : null;
  const says = shown && meaning(shown, topic.key);
  const place = shown && chosen.positions[looking];
  // room beside the row of drawn cards, which takes two columns for the Celtic Cross
  const room = { side: needed > 3 ? 190 : 140, top: 124 };

  return (
    <main className={`reading step-${step}${open ? ' open' : ''}`}>
      <header>
        <h1>Ask the Stars</h1>
        <div className="tools">
          <button type="button" aria-pressed={muted} onClick={() => onSave({ ...save, settings: { ...save.settings, mute: !muted } })}>Mute</button>
          {step !== 'topic' && <button type="button" onClick={again}>Start again</button>}
        </div>
      </header>

      {step === 'topic' && (
        <section className="topics">
          <h2>What is on your mind?</h2>
          <div>{TOPICS.map(t => <button key={t.key} type="button" onClick={() => pickTopic(t)}><strong>{t.name}</strong><span>{t.hint}</span></button>)}</div>
          <p className="note">Readers start with one clear topic. This table uses the 22 Major Arcana, the big themes of a full 78-card deck.</p>
        </section>
      )}

      {step === 'ask' && (
        <section className="ask book">
          <div>
          <h2>{`${topic.name}: hold one question in mind`}</h2>
          <div className="questions">
            {topic.questions.map(q => <button key={q} type="button" aria-pressed={question === q} onClick={() => setQuestion(q)}>{q}</button>)}
          </div>
          <label className="own">Or write your own
            <input type="text" maxLength="140" placeholder="Open questions work best: what, how" value={topic.questions.includes(question) ? '' : question} onChange={e => setQuestion(e.target.value)} />
          </label>
          </div>
          <div>
          <h2>Choose your spread</h2>
          <div className="spreads">
            {spreadsFor(topic.key).map(s => <button key={s.key} type="button" aria-pressed={chosen.key === s.key} onClick={() => setSpreadKey(s.key)}><strong>{s.name}</strong><span>{s.about}</span></button>)}
          </div>
          <label className="check"><input type="checkbox" checked={reversals || chosen.key === 'yesno'} disabled={chosen.key === 'yesno'} onChange={e => setReversals(e.target.checked)} /> Use reversed cards, which change the meaning</label>
          <button type="button" className="primary" onClick={mix}>Shuffle the deck</button>
          </div>
        </section>
      )}

      {(step === 'shuffle' || step === 'cut' || step === 'draw') && <p className="asked">{question}</p>}

      {step === 'shuffle' && (
        <section className="ritual">
          <div key={mixing} className="riffle" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <span key={i} style={{ '--i': i }}><Back /></span>)}</div>
          <p>Think about your question while the cards mix. Shuffle until it feels right.</p>
          <div className="row">
            <button type="button" disabled={busy} onClick={mix}>Shuffle again</button>
            {!busy && <button type="button" className="primary" onClick={() => { hear('flip'); setStep('cut'); }}>Cut the deck</button>}
          </div>
        </section>
      )}

      {step === 'cut' && (
        <section className="ritual">
          <div className="piles">
            {[0, 1, 2].map(i => <button key={i} type="button" onClick={() => cutAt(i)}><span><Back /><Back /><Back /></span>{`Pile ${i + 1}`}</button>)}
          </div>
          <p>The deck is cut in three. Choose the pile that draws you, and it goes on top.</p>
        </section>
      )}

      {(step === 'draw' || step === 'read') && (
        <div className="board">
          <div className="rail">
            <ol className={`spot ${chosen.key}`}>
              {chosen.positions.map((p, i) => (
                <li key={p.title} className={`p${i}`}>
                  {i >= taken.length ? <span className="empty">{i + 1}</span> : (
                    <button type="button" className={`draw-in${turned.includes(i) ? ' up' : ''}`} aria-label={turned.includes(i) ? `${p.title}: ${CARDS[drawn[i].id].name}${drawn[i].reversed ? ', reversed' : ''}` : `Turn over ${p.title}`}
                      aria-pressed={looking === i} disabled={step !== 'read'} onClick={() => turn(i)}>
                      <span className="flip">
                        <span className="under"><Back /></span>
                        <span className="over">{turned.includes(i) && <><Face id={drawn[i].id} />{drawn[i].reversed && <span className="rev">reversed</span>}</>}</span>
                      </span>
                    </button>
                  )}
                  <span className="where">{p.title}</span>
                </li>
              ))}
            </ol>
            {open && (
              <div className="run">
                {auto
                  ? <><p role="status">{`Card ${looking + 1} of ${needed}`}</p><button type="button" onClick={() => setAuto(false)}>Stop here</button></>
                  : <button type="button" onClick={turnAll}>{done ? 'Play all again' : 'Turn all the cards'}</button>}
                {done && <button type="button" onClick={() => told.current?.scrollIntoView?.({ behavior: 'smooth' })}>Whole reading</button>}
              </div>
            )}
          </div>

          {step === 'draw' && (
            <section className="pick">
              <p role="status">{`Draw ${needed} ${needed === 1 ? 'card' : 'cards'}. ${needed - taken.length} left.`}</p>
              <div className="hand">
                {deck.map((c, i) => !taken.includes(i) && taken.length < needed && (
                  <button key={c.id} type="button" style={{ '--i': i - (deck.length - 1) / 2 }} aria-label={`Draw card ${i + 1}`} onClick={() => draw(i)}><Back /></button>
                ))}
              </div>
            </section>
          )}

          {step === 'read' && !open && (
            <aside className="book pages">
              <button type="button" className="primary" onClick={turnAll}>Turn all the cards</button>
              <p>Tap a card to turn it over and summon it. Take them one at a time, left to right.</p>
            </aside>
          )}

          {shown && (
            <div className="stage" ref={stage}>
              <CardPage key={`${looking}-${run}`} id={shown.id} save={save} onSave={onSave} reading={{
                room, turned: shown.reversed, onFinished: finished,
                above: <p className="asks">{`${place.title}: ${place.asks.toLowerCase()}`}</p>,
                says: (
                  <div className="for-you">
                    {shown.reversed && <p className="upside">This card came up reversed.</p>}
                    {chosen.key === 'yesno' && <p className="verdict">{answer(shown)}</p>}
                    <h3>In your reading</h3>
                    {shown.reversed && <p className="keywords">{says.keywords.join(', ')}</p>}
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
          <h2>Your reading</h2>
          {question && <p className="asks">{question}</p>}
          <ul>{story(chosen, drawn).map(line => <li key={line}>{line}</li>)}</ul>
          <p>Look at the cards together. What do they have in common, and which one surprised you?</p>
          <Chat key={chatKey} reading={readingPayload(topic, question, chosen, drawn)} signature={chatKey} store={chatStore} url={chatUrl} fetchImpl={chatFetch} />
          <p className="note">A reading is a way to think a question through. It does not decide what happens next.</p>
        </section>
      )}
    </main>
  );
}
