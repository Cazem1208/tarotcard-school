import { useEffect, useRef, useState } from 'react';
import { LESSONS } from '../logic/lessons';
import { buildQuiz, passed } from '../logic/quiz';
import { faceUrl } from '../summon/faces';
import { Original } from '../components/Original';
import { useLang } from '../i18n';

export function Lesson({ id, save, onSave, rng = Math.random }) {
  const { t, cards, list } = useLang();
  const lesson = LESSONS[id];
  const [quiz, setQuiz] = useState(null); // null while learning
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState(null);
  const [right, setRight] = useState(0);
  const after = useRef(null);
  // on a short screen the result and Next would otherwise sit below the fold
  useEffect(() => { if (picked !== null) after.current?.scrollIntoView?.({ block: 'nearest' }); }, [picked]);
  const side = card => (lesson.reversed ? card.reversed : card);

  const begin = () => { setQuiz(buildQuiz(id, rng)); setAt(0); setPicked(null); setRight(0); };

  function next() {
    const total = right + (picked === quiz[at].cardId ? 1 : 0);
    setRight(total); setPicked(null); setAt(at + 1);
    if (at + 1 === quiz.length && passed(total) && !save.passed.includes(id)) onSave({ ...save, passed: [...save.passed, id] });
  }

  if (!quiz) return (
    <main className="lesson">
      <h1>{lesson.reversed ? t('Lesson {n}, reversed', { n: id + 1 }) : t('Lesson {n}', { n: id + 1 })}</h1>
      {lesson.cardIds.map(cardId => {
        const card = cards[cardId];
        return (
          <section key={cardId} className="learn">
            <img src={faceUrl(cardId)} alt="" />
            <Original cardId={cardId} />
            <div>
              <h2>{`${card.numeral} ${card.name}`}</h2>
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
      <h1>{t('{right} of {total}', { right, total: quiz.length })}</h1>
      <p>{!passed(right) ? t('You need 4 to pass. Have another go.') : id + 1 < LESSONS.length ? t('Passed. The next lesson is open.') : t('Passed. That was the last lesson on the road.')}</p>
      {!passed(right) && <button type="button" className="primary" onClick={begin}>{t('Try again')}</button>}
      {passed(right) && id + 1 < LESSONS.length && <a className="primary" href={`#/lesson/${id + 1}`}>{t('Next lesson')}</a>}
      <a href="#/lessons">{t('All lessons')}</a>
    </main>
  );

  const q = quiz[at], card = cards[q.cardId], answered = picked !== null;
  const which = lesson.reversed ? t('Which card means this reversed?') : t('Which card means this?');
  return (
    <main className="lesson quiz">
      <p>{t('Question {n} of {total}', { n: at + 1, total: quiz.length })}</p>
      <div className="question" data-testid="question" data-card-id={q.cardId}>
        {q.kind === 'picture' && <><h1>{t('Which card is this?')}</h1><img src={faceUrl(q.cardId)} alt={t('Card picture')} /></>}
        {q.kind === 'keywords' && <><h1>{which}</h1><p className="clue">{list(side(card).keywords)}</p></>}
        {q.kind === 'short' && <><h1>{which}</h1><p className="clue">{side(card).short}</p></>}
      </div>
      <div className="options">
        {q.options.map(option => (
          <button key={option} type="button" data-testid="option" disabled={answered}
            className={!answered ? undefined : option === q.cardId ? 'right' : option === picked ? 'wrong' : undefined}
            onClick={() => setPicked(option)}>{cards[option].name}</button>
        ))}
      </div>
      {answered && (
        <div className="after" ref={after}>
          <p role="status">{picked === q.cardId ? t('Correct.') : t('Not quite. It is {card}.', { card: card.name })}</p>
          <button type="button" className="primary" onClick={next}>{t('Next')}</button>
        </div>
      )}
    </main>
  );
}
