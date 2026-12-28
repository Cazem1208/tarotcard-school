import { Face } from '../components/Face';
import { Back } from '../components/Back';
import { Wheel } from '../components/Wheel';
import { Lanterns } from '../components/Lanterns';
import { Daily } from '../components/Daily';
import { useTrack } from '../components/useTrack';
import { tap, brush } from '../components/uiSound';
import { HOME_TRACK } from '../data/tracks';
import { useLang } from '../i18n';

const FAN = [0, 36, 8, 17, 61, 19, 72]; // a few from every part of the deck
// the card under the pointer leans toward it, and the light slides across
function lean(e) {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', ((e.clientX - box.left) / box.width - .5).toFixed(3));
  e.currentTarget.style.setProperty('--my', ((e.clientY - box.top) / box.height - .5).toFixed(3));
}
const level = e => { e.currentTarget.style.removeProperty('--mx'); e.currentTarget.style.removeProperty('--my'); };

export function Home({ save, onSave }) {
  const { t, cards } = useLang();
  const muted = save.settings.mute;
  const playing = useTrack(HOME_TRACK, muted);
  // what you hear when you pick something up
  const touch = sound => ({ onClick: () => tap(sound, muted), onPointerEnter: () => brush(muted) });
  return (
    <main className="home">
      <Lanterns />
      <div className="music">
        <button type="button" aria-pressed={muted} onClick={() => onSave({ ...save, settings: { ...save.settings, mute: !muted } })}>{t('Mute')}</button>
        {!playing && !muted && <p>{t('Tap anywhere to start the music')}</p>}
      </div>
      <header>
        <h1>{t('Card School')}</h1>
        <p>{t('The Fool sets out to meet every card. Pull up a chair and walk the road with him.')}</p>
      </header>
      <div className="table">
        <Wheel />
        <ul className="fan">
          {FAN.map((id, i) => (
            <li key={id} style={{ '--k': i - 3 }}>
              <a href={`#/card/${id}`} aria-label={t('See {card}', { card: cards[id].name })} {...touch('flip')} onPointerMove={lean} onPointerLeave={level}><Face id={id} /></a>
            </li>
          ))}
        </ul>
      </div>
      <nav className="things">
        <Daily save={save} onSave={onSave} />
        <a className="thing library-door" href="#/library" {...touch('deck')}>
          <span className="deck" aria-hidden="true"><Back /><Back /><Back /></span>
          <strong>{t('Card library')}</strong><span>{t('Open any card and watch it come alive')}</span>
        </a>
        <a className="thing stars" href="#/reading" {...touch('shuffle')}>
          <span className="spread" aria-hidden="true"><Back /><Back /><Back /></span>
          <strong>{t('Ask the Stars')}</strong><span>{t('Shuffle, cut and draw your own reading')}</span>
        </a>
        <a className="thing" href="#/lessons" {...touch('page')}>
          <span className="tome" aria-hidden="true"><em>{t('Book of')}<br />{t('lessons')}</em></span>
          <strong>{t('Lessons')}</strong><span>{t('A few cards at a time, then a short quiz')}</span>
        </a>
      </nav>
      <ul className="later"><li>{t('Reading challenge: coming soon')}</li><li>{t('Card battle: coming soon')}</li></ul>
      {/* the licence of the music asks for this credit */}
      <p className="credit">{t('Music by')} <a href="https://incompetech.com">Kevin MacLeod (incompetech.com)</a>: “Frost Waltz”, “Gymnopedie No. 1”. <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
    </main>
  );
}
