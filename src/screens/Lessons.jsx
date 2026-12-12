import { CARDS } from '../data/cards';
import { LESSONS, isOpen } from '../logic/lessons';

export function Lessons({ save }) {
  const item = l => {
    const names = l.cardIds.map(id => CARDS[id].name).join(', ');
    const body = <><strong>{`Lesson ${l.index + 1}`}</strong><span>{names}</span></>;
    if (!isOpen(l.index, save.passed)) return <li key={l.index} className="locked">{body}<em>Locked</em></li>;
    return <li key={l.index}><a href={`#/lesson/${l.index}`}>{body}<em>{save.passed.includes(l.index) ? 'Passed' : 'Start'}</em></a></li>;
  };
  return (
    <main className="lessons">
      <h1>Lessons</h1>
      <p>Pass a quiz to open the next lesson.</p>
      <h2>Upright</h2>
      <ol>{LESSONS.filter(l => !l.reversed).map(item)}</ol>
      <h2>Reversed</h2>
      <ol>{LESSONS.filter(l => l.reversed).map(item)}</ol>
    </main>
  );
}
