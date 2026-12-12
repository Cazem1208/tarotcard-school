import { useEffect, useRef, useState } from 'react';
import { parseRoute } from './logic/route';
import { loadSave, writeSave } from './logic/save';
import { Home } from './screens/Home';
import { Library } from './screens/Library';
import { CardPage } from './screens/CardPage';
import { Lessons } from './screens/Lessons';
import { Lesson } from './screens/Lesson';
import { Reading } from './screens/Reading';
import { Sky } from './components/Sky';
import { Stardust } from './components/Stardust';

// even reading window.localStorage can throw when storage is blocked
const storage = () => { try { return window.localStorage; } catch { return null; } };

export function App() {
  const [save, setSave] = useState(() => loadSave(storage()));
  const [hash, setHash] = useState(location.hash);
  const table = useRef({}); // the reading in progress
  useEffect(() => {
    const follow = () => { setHash(location.hash); window.scrollTo?.(0, 0); };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  const onSave = next => { setSave(next); writeSave(storage(), next); };
  const route = parseRoute(hash, save.passed);

  return (
    <>
      <Sky />
      <Stardust active={route.screen === 'home'} />
      <nav className="top">
        <a href="#/">Card School</a>
        <span>{[['library', 'Library'], ['reading', 'Ask the Stars'], ['lessons', 'Lessons']].map(([to, name]) =>
          <a key={to} href={`#/${to}`} aria-current={route.screen.startsWith(to.slice(0, 4)) ? 'page' : undefined}>{name}</a>)}</span>
      </nav>
      {route.screen === 'home' && <Home save={save} onSave={onSave} />}
      {route.screen === 'library' && <Library />}
      {route.screen === 'card' && <CardPage key={route.id} id={route.id} save={save} onSave={onSave} />}
      {route.screen === 'reading' && <Reading save={save} onSave={onSave} memory={table.current} />}
      {route.screen === 'lessons' && <Lessons save={save} />}
      {route.screen === 'lesson' && <Lesson key={route.id} id={route.id} save={save} onSave={onSave} />}
    </>
  );
}
