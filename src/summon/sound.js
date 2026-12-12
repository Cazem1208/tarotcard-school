// The sound of one card page. Effects play at once; a card's score follows the summon's clock.
import { createKit, VOICES, SFX } from './audio/instruments';
import { due } from './audio/score';

const AHEAD = .5; // seconds of sound prepared in advance
const LATE = .25; // anything older than this is dropped, so sounds never pile up
export const LOUDNESS = .6; // leaves room for thunder and roars without distortion

// Phones only let sound play from a context that a tap has unlocked, so every card shares one.
let shared = null;
function sharedContext(Audio) {
  if (shared?.Audio !== Audio) shared = { Audio, ac: new Audio() };
  return shared.ac;
}

export function createSound({ context } = {}) {
  let ac = null, out = null, kit = null, muted = false, score = null, cursor = 0;

  function ready() {
    if (!ac) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!context && !Audio) return false;
      ac = context ?? sharedContext(Audio);
    }
    if (!context) ac.resume();
    if (!out) {
      out = ac.createGain(); out.gain.value = muted ? 0 : LOUDNESS;
      kit = createKit(ac, out);
    }
    return true;
  }
  const stop = () => { if (out) { out.disconnect(); out = null; kit = null; } };

  return {
    play(name, arg) { if (ready()) SFX[name](kit, ac.currentTime, arg); },
    unlock() { ready(); },
    load(next) { score = next; cursor = 0; },
    rewind(to = 0) { cursor = to; },
    // called every frame with the summon's time; prepares what is coming
    advance(u) {
      if (!score) return;
      if (cursor < u - LATE) cursor = u;
      const until = u + AHEAD;
      if (until <= cursor) return;
      const events = due(score, cursor, until);
      cursor = until;
      if (!events.length || muted || !ready()) return;
      for (const e of events) {
        const t = ac.currentTime + Math.max(0, e.at - u);
        if (e.voice) VOICES[e.voice](kit, e.midi, t, e.dur, e.vel);
        else SFX[e.sfx](kit, t, e.arg);
      }
    },
    pause() { ac?.suspend?.(); },
    resume() { ac?.resume?.(); },
    setMuted(value) { muted = value; if (out) out.gain.value = value ? 0 : LOUDNESS; },
    stop,
    dispose() { stop(); ac = null; },
  };
}
