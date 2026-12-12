import { useEffect, useRef } from 'react';
import { createPlayer } from '../summon/player';
import { createSound } from '../summon/sound';
import { summonFor } from '../summon/index';
import { getFace } from '../summon/faces';

export function SummonView({ card, settings, onSettings }) {
  const canvas = useRef(null), player = useRef(null);

  useEffect(() => {
    const sound = createSound();
    player.current = createPlayer(canvas.current, { card, summon: summonFor(card.id), face: getFace(card.id), settings, sound });
    const watch = globalThis.IntersectionObserver
      && new IntersectionObserver(entries => player.current.setVisible(entries.at(-1).isIntersecting));
    watch?.observe(canvas.current);
    return () => { watch?.disconnect(); player.current.destroy(); sound.dispose(); };
  }, [card]); // settings are applied below without restarting the show

  useEffect(() => { player.current.setSettings(settings); }, [settings]);

  const tap = () => { if (['back', 'done'].includes(player.current.phase())) player.current.play(); };
  const toggle = key => onSettings({ ...settings, [key]: !settings[key] });

  return (
    <div className="summon">
      <canvas ref={canvas} width="600" height="900" onClick={tap} aria-label={`${card.name} card. Tap to summon it.`} />
      <div className="controls">
        <button type="button" onClick={() => player.current.play()}>Play</button>
        <button type="button" onClick={() => player.current.skip()}>Skip</button>
        <button type="button" aria-pressed={settings.lessShake} onClick={() => toggle('lessShake')}>Less shaking</button>
        <button type="button" aria-pressed={settings.mute} onClick={() => toggle('mute')}>Mute</button>
      </div>
    </div>
  );
}
