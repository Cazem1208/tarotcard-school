import { useEffect, useRef, useState } from 'react';
import { CARDS } from '../data/cards';
import { LESSONS } from '../logic/lessons';
import { buildQuiz, passed } from '../logic/quiz';
import { faceUrl } from '../summon/faces';
import { Original } from '../components/Original';

export function Lesson({ id, save, onSave, rng = Math.random }) {
  const lesson = LESSONS[id];
  const [quiz, setQuiz] = useState(null); // null while learning
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState(null);
  const [right, setRight] = useState(0);
  const after = useRef(null);
  // on a short screen the result and Next would otherwise sit below the fold
  useEffect(() => { if (picked !== null) after.current?.scrollIntoView?.({ block: 'nearest' }); }, [picked]);
  const side = card => (lesson.reversed ? card.reversed : card);
  const turned = lesson.reversed ? 'turned' : undefined;

  const begin = () => { setQuiz(buildQuiz(id, rng)); setAt(0); setPicked(null); setRight(0); };

  function next() {
    const total = right + (picked === quiz[at].cardId ? 1 : 0);
    setRight(total); setPicked(null); setAt(at + 1);
    if (at + 1 === quiz.length && passed(total) && !save.passed.includes(id)) onSave({ ...save, passed: [...save.passed, id] });
  }

  if (!quiz) return (
    <main className="lesson">
      <h1>{`Lesson ${id + 1}${lesson.reversed ? ', reversed' : ''}`}</h1>
      {lesson.cardIds.map(cardId => {
        const card = CARDS[cardId];
        return (
          <section key={cardId} className="learn">
            <img className={turned} src={faceUrl(cardId)} alt="" />
            <Original cardId={cardId} turned={lesson.reversed} />
            <div>
              <h2>{`${card.numeral} ${card.name}`}</h2>
              <p className="keywords">{side(card).keywords.join(', ')}</p>
              <p>{side(card).short}</p>
              <p className="journey">{card.journey}</p>
              <a href={`#/card/${cardId}`}>See its summon</a>
            </div>
          </section>
        );
      })}
      <button type="button" className="primary" onClick={begin}>Start quiz</button>
    </main>
  );

  if (at === quiz.length) return (
    <main className="lesson result">
      <h1>{`${right} of ${quiz.length}`}</h1>
      <p>{passed(right) ? 'Passed. The next lesson is open.' : 'You need 4 to pass. Have another go.'}</p>
      {!passed(right) && <button type="button" className="primary" onClick={begin}>Try again</button>}
      {passed(right) && id + 1 < LESSONS.length && <a className="primary" href={`#/lesson/${id + 1}`}>Next lesson</a>}
      <a href="#/lessons">All lessons</a>
    </main>
  );

  const q = quiz[at], card = CARDS[q.cardId], answered = picked !== null;
  const way = lesson.reversed ? ' reversed' : '';
  return (
    <main className="lesson quiz">
      <p>{`Question ${at + 1} of ${quiz.length}`}</p>
      <div className="question" data-testid="question" data-card-id={q.cardId}>
        {q.kind === 'picture' && <><h1>{`Which card is this${way}?`}</h1><img className={turned} src={faceUrl(q.cardId)} alt="Card picture" /></>}
        {q.kind === 'keywords' && <><h1>{`Which card means this${way}?`}</h1><p className="clue">{side(card).keywords.join(', ')}</p></>}
        {q.kind === 'short' && <><h1>{`Which card means this${way}?`}</h1><p className="clue">{side(card).short}</p></>}
      </div>
      <div className="options">
        {q.options.map(option => (
          <button key={option} type="button" data-testid="option" disabled={answered}
            className={!answered ? undefined : option === q.cardId ? 'right' : option === picked ? 'wrong' : undefined}
            onClick={() => setPicked(option)}>{CARDS[option].name}</button>
        ))}
      </div>
      {answered && (
        <div className="after" ref={after}>
          <p role="status">{picked === q.cardId ? 'Correct.' : `Not quite. It is ${card.name}.`}</p>
          <button type="button" className="primary" onClick={next}>Next</button>
        </div>
      )}
    </main>
  );
}
