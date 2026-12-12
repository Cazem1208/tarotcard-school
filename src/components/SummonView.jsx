import { useEffect, useRef, useState } from 'react';
import { createPlayer } from '../summon/player';
import { createSound } from '../summon/sound';
import { SCORES } from '../summon/audio/scores';
import { summonFor } from '../summon/index';
import { getFace } from '../summon/faces';

export function SummonView({ card, settings, onSettings, style, onTap, autoPlay = false, onFinished }) {
  const canvas = useRef(null), player = useRef(null);
  const [show, setShow] = useState({ started: false, paused: false });
  const finished = useRef(onFinished);
  finished.current = onFinished;

  useEffect(() => {
    setShow({ started: false, paused: false });
    const sound = createSound();
    sound.load(SCORES[card.id]);
    player.current = createPlayer(canvas.current, { card, summon: summonFor(card.id), face: getFace(card.id), settings, sound, onFinished: () => finished.current?.() });
    if (autoPlay) { player.current.play(); sync(); }
    const watch = globalThis.IntersectionObserver
      && new IntersectionObserver(entries => player.current.setVisible(entries.at(-1).isIntersecting));
    watch?.observe(canvas.current);
    return () => { watch?.disconnect(); player.current.destroy(); sound.dispose(); };
  }, [card]); // settings are applied below without restarting the show

  useEffect(() => { player.current.setSettings(settings); }, [settings]);

  const sync = () => setShow({ started: player.current.phase() !== 'back', paused: player.current.paused() });
  const run = action => { player.current[action](); sync(); };
  // the first tap summons the card; later taps only expand or shrink it
  const tap = () => {
    const first = player.current.phase() === 'back';
    if (first) run('play');
    onTap?.(first);
  };
  const toggle = key => onSettings({ ...settings, [key]: !settings[key] });

  return (
    <div className="panel summon" style={style}>
      <canvas ref={canvas} width="600" height="900" onClick={tap} aria-label={`${card.name} card. Tap to summon it, tap again to enlarge it.`} />
      <div className="controls">
        <button type="button" onClick={() => run('play')}>{show.started ? 'Replay' : 'Play'}</button>
        <button type="button" disabled={!show.started} onClick={() => run(show.paused ? 'resume' : 'pause')}>{show.paused ? 'Resume' : 'Pause'}</button>
        <button type="button" onClick={() => run('skip')}>Skip</button>
        <button type="button" aria-pressed={settings.lessShake} onClick={() => toggle('lessShake')}>Less shaking</button>
        <button type="button" aria-pressed={settings.mute} onClick={() => toggle('mute')}>Mute</button>
      </div>
    </div>
  );
}
