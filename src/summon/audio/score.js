// A card's soundtrack as plain data, and what of it is due in a window of summon time.
const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function midi(name) {
  const [, letter, mark, octave] = /^([A-G])([#b]?)(\d)$/.exec(name);
  return STEPS[letter] + (mark === '#' ? 1 : mark === 'b' ? -1 : 0) + 12 * (Number(octave) + 1);
}

// "A4:1 C5:.5 -:.5 | A3+C4+E4:4" is note:beats, "-" a rest, "+" a chord. Bar lines are only for reading.
export function part(voice, vol, text) {
  const notes = [];
  let beat = 0;
  for (const token of text.split(/\s+/).filter(t => t && t !== '|')) {
    const [names, len] = token.split(':');
    if (names !== '-') notes.push({ beat, len: Number(len), midis: names.split('+').map(midi) });
    beat += Number(len);
  }
  return { voice, vol, notes, beats: beat };
}

/*
 * score: { bpm, at, parts, cues, every }
 *   at     summon second at which the music starts
 *   cues   [second, effect, argument]           once, timed to the picture
 *   every  [first second, gap, effect, argument] again and again
 */
export function due({ bpm, at = 0, parts = [], cues = [], every = [] }, from, to) {
  const out = [], beat = 60 / bpm;
  for (const [t, sfx, arg] of cues) if (t >= from && t < to) out.push({ at: t, sfx, arg });
  for (const [first, gap, sfx, arg] of every)
    for (let n = Math.max(0, Math.ceil((from - first) / gap)); first + n * gap < to; n++)
      out.push({ at: first + n * gap, sfx, arg });
  for (const p of parts) {
    const loop = p.beats * beat;
    for (const note of p.notes) {
      const first = at + note.beat * beat;
      for (let n = Math.max(0, Math.ceil((from - first) / loop)); first + n * loop < to; n++)
        for (const m of note.midis) out.push({ at: first + n * loop, voice: p.voice, midi: m, dur: note.len * beat, vel: p.vol });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

// Seconds since a named sound was last made, so a picture can move with it.
export function since({ cues = [], every = [] }, name, u) {
  let age = Infinity;
  for (const [t, sfx] of cues) if (sfx === name && u >= t) age = Math.min(age, u - t);
  for (const [first, gap, sfx] of every) if (sfx === name && u >= first) age = Math.min(age, (u - first) % gap);
  return age;
}
