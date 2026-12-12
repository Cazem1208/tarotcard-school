import { useEffect, useRef, useState } from 'react';
import { createSound } from '../summon/sound';

// Plays a looping score for as long as the screen is open. Returns whether it has begun.
export function useTune(score, muted) {
  const sound = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const tune = sound.current = createSound();
    tune.load(score);
    let clock = null;
    const begin = () => {
      if (clock) return;
      const began = Date.now();
      tune.unlock();
      clock = setInterval(() => tune.advance((Date.now() - began) / 1000), 200);
      setPlaying(true);
    };
    const gestures = ['pointerdown', 'keydown'];
    if (navigator.userActivation?.hasBeenActive) begin();
    else gestures.forEach(g => window.addEventListener(g, begin));
    return () => { gestures.forEach(g => window.removeEventListener(g, begin)); clearInterval(clock); tune.dispose(); };
  }, [score]);
  useEffect(() => { sound.current.setMuted(muted); }, [muted]);

  return playing;
}
