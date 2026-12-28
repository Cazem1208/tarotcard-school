import { CHAPTERS } from '../data/suits';
import { Emblem } from './Emblem';
import { useLang } from '../i18n';

// The five parts of the deck as a row of doors. `extra` says something about each, such as how far she has come.
export function Chapters({ to, chosen, all, extra }) {
  const { t } = useLang();
  const door = (key, name) => (
    <a key={key} href={key === 'all' ? `#/${to}` : `#/${to}/${key}`} aria-current={chosen === key ? 'page' : undefined} className={key}>
      {key !== 'all' && <Emblem of={key} />}<span>{name}{extra && <small>{extra(key)}</small>}</span>
    </a>
  );
  return <nav className="chapters" aria-label={t('Parts of the deck')}>{all && door('all', t('All 78'))}{CHAPTERS.map(c => door(c.key, t(c.name)))}</nav>;
}
