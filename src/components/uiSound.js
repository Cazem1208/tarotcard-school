// Little sounds for things you touch. One player for the whole game, so a click is still heard
// while the page it opened takes over.
import { createSound } from '../summon/sound';

let ui = null;
export function tap(name, muted, arg) {
  ui ??= createSound();
  ui.setMuted(muted);
  if (!muted) ui.play(name, arg);
}
// hovering must not be the first thing to open audio: browsers only allow that from a tap or key
export function brush(muted) {
  if (navigator.userActivation?.hasBeenActive) tap('slide', muted);
}
