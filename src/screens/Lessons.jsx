import { Face } from '../components/Face';
import { LESSONS, isOpen } from '../logic/lessons';
import { useLang } from '../i18n';

export function Lessons({ save }) {
  const { t, cards, list } = useLang();
  const item = l => {
    const names = list(l.cardIds.map(id => cards[id].name));
    const body = <><span className="thumbs">{l.cardIds.map(id => <Face key={id} id={id} />)}</span><strong>{t('Lesson {n}', { n: l.index + 1 })}</strong><span>{names}</span></>;
    if (!isOpen(l.index, save.passed)) return <li key={l.index} className="locked">{body}<em>{t('Locked')}</em></li>;
    return <li key={l.index}><a href={`#/lesson/${l.index}`}>{body}<em>{save.passed.includes(l.index) ? t('Passed') : t('Start')}</em></a></li>;
  };
  return (
    <main className="lessons">
      <h1>{t('Lessons')}</h1>
      <p>{t('Each lesson is a stop on the Fool\'s road. Pass its quiz to open the next.')}</p>
      <h2>{t('Upright')}</h2>
      <ol>{LESSONS.filter(l => !l.reversed).map(item)}</ol>
      <h2>{t('Reversed')}</h2>
      <ol>{LESSONS.filter(l => l.reversed).map(item)}</ol>
    </main>
  );
}
