import { useEffect, useRef, useState } from 'react';

// browsers only allow sound from a tap or a key; a finger counts when it lifts, a mouse when it presses
const GESTURES = ['pointerdown', 'pointerup', 'keydown'];

// Loops a music file for as long as the screen is open. `quiet` pauses it for a while. Returns whether it has begun.
export function useTrack({ file, volume }, muted, quiet = false) {
  const [playing, setPlaying] = useState(false);
  const wanted = useRef(true), sync = useRef(null);
  wanted.current = !muted && !quiet;

  useEffect(() => {
    const track = new Audio();
    track.preload = 'none'; // nothing is downloaded until it is about to play
    track.src = file; track.loop = true; track.volume = volume;
    let open = true;
    const ignore = () => GESTURES.forEach(g => window.removeEventListener(g, follow));
    function follow() {
      if (!wanted.current || document.hidden) { track.pause(); return; }
      track.play()?.then(() => { if (open) { ignore(); setPlaying(true); } }, () => { /* not allowed yet: the next tap tries again */ });
    }
    sync.current = follow;
    GESTURES.forEach(g => window.addEventListener(g, follow));
    document.addEventListener('visibilitychange', follow);
    return () => { open = false; ignore(); document.removeEventListener('visibilitychange', follow); track.pause(); };
  }, [file]);
  useEffect(() => { sync.current(); }, [file, muted, quiet]);

  return playing;
}
