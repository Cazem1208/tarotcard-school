import { useEffect, useState } from 'react';
import { parseRoute } from './logic/route';
import { loadSave, writeSave } from './logic/save';
import { Home } from './screens/Home';
import { Library } from './screens/Library';
import { CardPage } from './screens/CardPage';
import { Lessons } from './screens/Lessons';
import { Lesson } from './screens/Lesson';

// even reading window.localStorage can throw when storage is blocked
const storage = () => { try { return window.localStorage; } catch { return null; } };

export function App() {
  const [save, setSave] = useState(() => loadSave(storage()));
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const follow = () => { setHash(location.hash); window.scrollTo?.(0, 0); };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  const onSave = next => { setSave(next); writeSave(storage(), next); };
  const route = parseRoute(hash, save.passed);

  return (
    <>
      <nav className="top">
        <a href="#/">Card School</a>
        <span><a href="#/library">Library</a><a href="#/lessons">Lessons</a></span>
      </nav>
      {route.screen === 'home' && <Home />}
      {route.screen === 'library' && <Library />}
      {route.screen === 'card' && <CardPage key={route.id} id={route.id} save={save} onSave={onSave} />}
      {route.screen === 'lessons' && <Lessons save={save} />}
      {route.screen === 'lesson' && <Lesson key={route.id} id={route.id} save={save} onSave={onSave} />}
    </>
  );
}
