import { useEffect, useRef, useState } from 'react';
import { LESSONS, nextLesson } from '../logic/lessons';
import { chapterOf } from '../data/suits';
import { Emblem } from '../components/Emblem';
import { Confetti } from '../components/Confetti';
import { tap } from '../components/uiSound';
import { buildQuiz, passed } from '../logic/quiz';
import { faceUrl } from '../summon/faces';
import { Original } from '../components/Original';
import { Face } from '../components/Face';
import { useLang } from '../i18n';

export function Lesson({ id, save, onSave, rng = Math.random }) {
  const { t, cards, list } = useLang();
  const lesson = LESSONS[id], following = nextLesson(id), muted = save.settings.mute, chapter = chapterOf(cards[lesson.cardIds[0]]);
  const [quiz, setQuiz] = useState(null); // null while learning
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState(null);
  const [right, setRight] = useState(0);
  const [marks, setMarks] = useState([]); // how each question went, for the dots
  const after = useRef(null);
  // on a short screen the result and Next would otherwise sit below the fold
  useEffect(() => { if (picked !== null) after.current?.scrollIntoView?.({ block: 'nearest' }); }, [picked]);
  const side = card => (lesson.reversed ? card.reversed : card);

  const begin = () => { setQuiz(buildQuiz(id, rng)); setAt(0); setPicked(null); setRight(0); setMarks([]); };
  function pick(option) {
    const good = option === quiz[at].cardId;
    tap(good ? 'chime' : 'thunk', muted, good ? [659, 784, 988] : .1);
    setPicked(option); setMarks([...marks, good]);
  }

  function next() {
    const total = right + (picked === quiz[at].cardId ? 1 : 0);
    setRight(total); setPicked(null); setAt(at + 1);
    if (at + 1 === quiz.length && passed(total)) tap('firework', muted);
    if (at + 1 === quiz.length && passed(total) && !save.passed.includes(id)) onSave({ ...save, passed: [...save.passed, id] });
  }

  // 1 to 4 answer, and Enter goes on, for anyone at a keyboard
  const keys = useRef(null);
  keys.current = e => {
    if (!quiz || at === quiz.length || picked !== null || e.ctrlKey || e.metaKey || e.altKey) return;
    const option = quiz[at].options[Number(e.key) - 1];
    if (option !== undefined) pick(option);
  };
  useEffect(() => { const press = e => keys.current(e); window.addEventListener('keydown', press); return () => window.removeEventListener('keydown', press); }, []);
  useEffect(() => { if (picked !== null) after.current?.querySelector('button').focus({ preventScroll: true }); }, [picked]);

  if (!quiz) return (
    <main className="lesson">
      <h1>{lesson.reversed ? t('Lesson {n}, reversed', { n: lesson.n }) : t('Lesson {n}', { n: lesson.n })}</h1>
      <p className="about part"><Emblem of={chapter.key} /> {t(chapter.name)}</p>
      {lesson.cardIds.map(cardId => {
        const card = cards[cardId];
        return (
          <section key={cardId} className="learn">
            <Face id={cardId} />
            <Original cardId={cardId} />
            <div>
              <h2>{[card.numeral, card.name].filter(Boolean).join(' ')}</h2>
              <p className="keywords">{list(side(card).keywords)}</p>
              <p>{side(card).short}</p>
              <p className="journey">{card.journey}</p>
              <a href={`#/card/${cardId}`}>{t('See its summon')}</a>
            </div>
          </section>
        );
      })}
      <button type="button" className="primary" onClick={begin}>{t('Start quiz')}</button>
    </main>
  );

  if (at === quiz.length) return (
    <main className="lesson result">
      {passed(right) && <Confetti />}
      <h1>{t('{right} of {total}', { right, total: quiz.length })}</h1>
      <div className="won" aria-hidden="true">{lesson.cardIds.map((cardId, i) => <span key={cardId} style={{ '--k': i - (lesson.cardIds.length - 1) / 2 }}><Face id={cardId} /></span>)}</div>
      <p>{!passed(right) ? t('You need 4 to pass. Have another go.') : following !== null ? t('Passed. The next lesson is open.') : t('Passed. That was the last lesson on the road.')}</p>
      {!passed(right) && <button type="button" className="primary" onClick={begin}>{t('Try again')}</button>}
      {passed(right) && following !== null && <a className="primary" href={`#/lesson/${following}`}>{t('Next lesson')}</a>}
      <a href={`#/lessons/${lesson.chapter}`}>{t('All lessons')}</a>
    </main>
  );

  const q = quiz[at], card = cards[q.cardId], answered = picked !== null;
  const which = lesson.reversed ? t('Which card means this reversed?') : t('Which card means this?');
  return (
    <main className="lesson quiz">
      <p className="dots"><span aria-hidden="true">{quiz.map((_, i) => <i key={i} className={i < marks.length ? (marks[i] ? 'good' : 'bad') : i === at ? 'now' : undefined} />)}</span>{t('Question {n} of {total}', { n: at + 1, total: quiz.length })}</p>
      <div className="question" data-testid="question" data-card-id={q.cardId}>
        {q.kind === 'picture' && <><h1>{t('Which card is this?')}</h1><img src={faceUrl(q.cardId)} alt={t('Card picture')} /></>}
        {q.kind === 'keywords' && <><h1>{which}</h1><p className="clue">{list(side(card).keywords)}</p></>}
        {q.kind === 'short' && <><h1>{which}</h1><p className="clue">{side(card).short}</p></>}
      </div>
      <div className="options">
        {q.options.map(option => (
          <button key={option} type="button" data-testid="option" disabled={answered}
            className={!answered ? undefined : option === q.cardId ? 'right' : option === picked ? 'wrong' : undefined}
            onClick={() => pick(option)}>{cards[option].name}</button>
        ))}
      </div>
      {answered && (
        <div className="after" ref={after}>
          <p role="status">{picked === q.cardId ? t('Correct.') : t('Not quite. It is {card}.', { card: card.name })}</p>
          {/* one more look at why, while it is fresh */}
          <div className="why"><Face id={q.cardId} /><p>{q.kind === 'short' ? list(side(card).keywords) : side(card).short}</p></div>
          <button type="button" className="primary" onClick={next}>{t('Next')}</button>
        </div>
      )}
    </main>
  );
}
