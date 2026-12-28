import { useEffect, useRef, useState } from 'react';
import { parseRoute } from './logic/route';
import { loadSave, writeSave } from './logic/save';
import { Home } from './screens/Home';
import { Library } from './screens/Library';
import { CardPage } from './screens/CardPage';
import { Lessons } from './screens/Lessons';
import { Lesson } from './screens/Lesson';
import { Reading } from './screens/Reading';
import { Journal } from './screens/Journal';
import { Sky } from './components/Sky';
import { Stardust } from './components/Stardust';
import { LangContext, VOICES } from './i18n';

// even reading window.localStorage can throw when storage is blocked
const storage = () => { try { return window.localStorage; } catch { return null; } };

export function App() {
  const [save, setSave] = useState(() => loadSave(storage()));
  const [hash, setHash] = useState(location.hash);
  const table = useRef({}), at = useRef(null); // the reading in progress, and the screen she is on
  useEffect(() => {
    // changing the part of the deck keeps the page where it is
    const follow = () => { const screen = () => location.hash.split('/')[1]; if (screen() !== at.current) window.scrollTo?.(0, 0); at.current = screen(); setHash(location.hash); };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  const onSave = next => { setSave(next); writeSave(storage(), next); };
  const route = parseRoute(hash, save.passed);
  const voice = VOICES[save.settings.lang], { t } = voice;
  const speak = lang => onSave({ ...save, settings: { ...save.settings, lang } });
  useEffect(() => { document.documentElement.lang = voice.lang === 'zh' ? 'zh-Hans' : 'en'; document.title = t('Card School'); }, [voice]);

  return (
    <LangContext.Provider value={voice}>
      <Sky />
      <Stardust active={route.screen === 'home'} />
      <nav className="top">
        <a href="#/">{t('Card School')}</a>
        <span>{[['library', 'Library'], ['reading', 'Ask the Stars'], ['lessons', 'Lessons']].map(([to, name]) =>
          <a key={to} href={`#/${to}`} aria-current={route.screen.startsWith(to.slice(0, 4)) || (to === 'reading' && route.screen === 'journal') ? 'page' : undefined}>{t(name)}</a>)}</span>
        <div className="langs" role="group" aria-label={t('Language')}>
          <button type="button" lang="en" aria-pressed={voice.lang === 'en'} onClick={() => speak('en')}>EN</button>
          <button type="button" lang="zh-Hans" aria-pressed={voice.lang === 'zh'} onClick={() => speak('zh')}>中文</button>
        </div>
      </nav>
      {route.screen === 'home' && <Home save={save} onSave={onSave} />}
      {route.screen === 'library' && <Library save={save} chapter={route.chapter} />}
      {route.screen === 'card' && <CardPage key={route.id} id={route.id} save={save} onSave={onSave} />}
      {route.screen === 'reading' && <Reading save={save} onSave={onSave} memory={table.current} />}
      {route.screen === 'journal' && <Journal save={save} onSave={onSave} />}
      {route.screen === 'lessons' && <Lessons save={save} chapter={route.chapter} />}
      {route.screen === 'lesson' && <Lesson key={route.id} id={route.id} save={save} onSave={onSave} />}
    </LangContext.Provider>
  );
}
