import { Face } from '../components/Face';
import { Chapters } from '../components/Chapters';
import { CHAPTERS } from '../data/suits';
import { isOpen, lessonsIn } from '../logic/lessons';
import { useLang } from '../i18n';

export function Lessons({ save, chapter = 'major' }) {
  const { t, cards, list } = useLang();
  const here = lessonsIn(chapter), about = CHAPTERS.find(c => c.key === chapter);
  const done = key => { const all = lessonsIn(key); return `${all.filter(l => save.passed.includes(l.index)).length}/${all.length}`; };
  const item = l => {
    const names = list(l.cardIds.map(id => cards[id].name)), passed = save.passed.includes(l.index);
    const body = <><span className="thumbs">{l.cardIds.map(id => <Face key={id} id={id} />)}</span><strong>{t('Lesson {n}', { n: l.n })}</strong><span>{names}</span></>;
    if (!isOpen(l.index, save.passed)) return <li key={l.index} className="locked">{body}<em>{t('Locked')}</em></li>;
    return <li key={l.index} className={passed ? 'passed' : undefined}><a href={`#/lesson/${l.index}`}>{body}<em>{passed ? t('Passed') : t('Start')}</em></a></li>;
  };
  return (
    <main className="lessons">
      <h1>{t('Lessons')}</h1>
      <p>{t('Each lesson is a stop on the road. Pass its quiz to open the next. You can begin any part of the deck when you like.')}</p>
      <Chapters to="lessons" chosen={chapter} extra={done} />
      <p className="about">{t(about.about)}</p>
      <h2>{t('Upright')}</h2>
      <ol>{here.filter(l => !l.reversed).map(item)}</ol>
      <h2>{t('Reversed')}</h2>
      <ol>{here.filter(l => l.reversed).map(item)}</ol>
    </main>
  );
}
