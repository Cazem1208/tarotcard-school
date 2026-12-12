import { Face } from '../components/Face';
import { Back } from '../components/Back';
import { Wheel } from '../components/Wheel';
import { Lanterns } from '../components/Lanterns';
import { useTune } from '../components/useTune';
import { tap, brush } from '../components/uiSound';
import { HOME } from '../summon/audio/home';
import { CARDS } from '../data/cards';

const FAN = [0, 8, 4, 17, 13, 18, 19];
// the card under the pointer leans toward it, and the light slides across
function lean(e) {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', ((e.clientX - box.left) / box.width - .5).toFixed(3));
  e.currentTarget.style.setProperty('--my', ((e.clientY - box.top) / box.height - .5).toFixed(3));
}
const level = e => { e.currentTarget.style.removeProperty('--mx'); e.currentTarget.style.removeProperty('--my'); };

export function Home({ save, onSave }) {
  const muted = save.settings.mute;
  const playing = useTune(HOME, muted);
  // what you hear when you pick something up
  const touch = sound => ({ onClick: () => tap(sound, muted), onPointerEnter: () => brush(muted) });
  return (
    <main className="home">
      <Lanterns />
      <div className="music">
        <button type="button" aria-pressed={muted} onClick={() => onSave({ ...save, settings: { ...save.settings, mute: !muted } })}>Mute</button>
        {!playing && !muted && <p>Tap anywhere to start the music</p>}
      </div>
      <header>
        <h1>Card School</h1>
        <p>The Fool sets out to meet every card. Pull up a chair and walk the road with him.</p>
      </header>
      <div className="table">
        <Wheel />
        <ul className="fan">
          {FAN.map((id, i) => (
            <li key={id} style={{ '--k': i - 3 }}>
              <a href={`#/card/${id}`} aria-label={`See ${CARDS[id].name}`} {...touch('flip')} onPointerMove={lean} onPointerLeave={level}><Face id={id} /></a>
            </li>
          ))}
        </ul>
      </div>
      <nav className="things">
        <a className="thing library-door" href="#/library" {...touch('deck')}>
          <span className="deck" aria-hidden="true"><Back /><Back /><Back /></span>
          <strong>Card library</strong><span>Open any card and watch it come alive</span>
        </a>
        <a className="thing stars" href="#/reading" {...touch('shuffle')}>
          <span className="spread" aria-hidden="true"><Back /><Back /><Back /></span>
          <strong>Ask the Stars</strong><span>Shuffle, cut and draw your own reading</span>
        </a>
        <a className="thing" href="#/lessons" {...touch('page')}>
          <span className="tome" aria-hidden="true"><em>Book of<br />lessons</em></span>
          <strong>Lessons</strong><span>Three cards at a time, then a short quiz</span>
        </a>
      </nav>
      <ul className="later"><li>Reading challenge: coming soon</li><li>Card battle: coming soon</li></ul>
    </main>
  );
}
