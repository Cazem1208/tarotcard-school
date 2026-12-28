// Soundtracks for the 56 Minor Arcana. Each card has its own tune; its suit decides who plays it.
// A tune is four bars. The second time round, another voice joins in underneath.
import { midi, part } from './score';

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const name = m => NAMES[m % 12] + (Math.floor(m / 12) - 1);

// "Am", "F#", "Bb", "Bdim": three notes going up from the octave asked for
export function chord(text, octave) {
  const [, root, kind] = /^([A-G][#b]?)(m|dim)?$/.exec(text), base = midi(root + octave);
  return [base, base + (kind ? 3 : 4), base + (kind === 'dim' ? 6 : 7)];
}

// Ways to play one chord for one bar. n is beats in the bar: 4, or 3 for a waltz.
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(' ');
const PLAY = {
  roll: (c, n) => { const [a, b, d] = chord(c, 3), order = [a, d, a + 12, b + 12, d + 12, b + 12, a + 12, d]; return each(n * 2, i => `${name(order[i % 8])}:.5`); },
  walk: (c, n) => { const [a, b, d] = chord(c, 3), order = [a, d, b, d]; return each(n, i => `${name(order[i])}:1`); },
  strum: (c, n) => { const [a, b, d] = chord(c, 3); return `${name(a)}:1 ` + each(n - 1, i => (i % 2 ? `${name(d - 12)}:1` : `${name(b)}+${name(d)}+${name(a + 12)}:1`)); },
  hold: (c, n) => `${chord(c, 3).map(name).join('+')}:${n}`,
  high: (c, n) => `${chord(c, 4).map(name).join('+')}:${n}`,
  root: (c, n) => { const [a, , d] = chord(c, 2); return n === 3 ? `${name(a)}:3` : `${name(a)}:2 ${name(d)}:2`; },
  drive: (c, n) => each(n, () => { const [a] = chord(c, 2); return `${name(a)}:.5 ${name(a)}:.25 ${name(a)}:.25`; }),
  beat: (c, n) => each(n, i => (i % 2 ? '-:1' : 'C2:1')),
  march: (c, n) => { const [a, , d] = chord(c, 2); return n === 3 ? `${name(a)}:2 ${name(d - 12)}:1` : `${name(a)}:1 -:1 ${name(d - 12)}:.5 ${name(d - 12)}:.5 ${name(a)}:1`; },
  clap: (c, n) => each(n, () => '-:.5 C6:.5'),
  toll: (c, n) => `${name(chord(c, 4)[2])}:${n}`,
};

// the nearest note of the chord underneath the tune, so the second voice always agrees with the first
function under(melody, chords, n) {
  let beat = 0;
  return melody.split(/\s+/).filter(t => t !== '|').map(token => {
    const [note, len] = token.split(':'), tones = chord(chords[Math.floor(beat / n + 1e-6)], 0).map(m => m % 12); beat += Number(len);
    if (note === '-') return token;
    let m = midi(note) - 3;
    while (!tones.includes(m % 12)) m--;
    return `${name(m)}:${len}`;
  }).join(' ');
}

const twice = text => `${text} ${text}`;
// band: "voice:way:volume", a few of them
function tune(bpm, [lead, second], melody, progression, band, { at = .2, level = 1, cues = [], every = [] } = {}) {
  const chords = progression.split(' '), n = part('', 1, melody).beats / 4, rest = `-:${n * 4}`;
  return {
    bpm, at, cues, every,
    parts: [
      part(lead, .85 * level, twice(melody)),
      part(second, .4 * level, `${rest} ${under(melody, chords, n)}`),
      ...band.split(' ').map(b => { const [voice, way, vol] = b.split(':'); return part(voice, vol * level, twice(chords.map(c => PLAY[way](c, n)).join(' '))); }),
    ],
  };
}

// The four little bands
const FIRE = 'pluck:strum:.5 bass:root:.4 drum:beat:.4 tap:clap:.25', RIDE = 'bass:drive:.6 drum:beat:.6 tap:clap:.35 strings:hold:.4';
const WATER = 'harp:roll:.5 pad:hold:.6', DEEP = 'harp:roll:.45 strings:hold:.4 choir:high:.3';
const AIR = 'pad:hold:.7 bass:root:.35', COLD = 'cello:hold:.4 bell:toll:.3';
const EARTH = 'pluck:walk:.5 cello:root:.45', FEAST = 'pluck:strum:.5 cello:root:.4 strings:high:.3 tap:clap:.2';
const open = [0, 'unfold'];

const TUNES = [
  // ---- Wands
  tune(112, ['brass', 'strings'], 'A4:1 D5:1 F#5:1.5 E5:.5 | D5:1 A4:1 B4:2 | G4:1 B4:1 D5:1.5 E5:.5 | F#5:1 E5:1 D5:2', 'D G Em D', FIRE, { at: 1.4, cues: [open, [.3, 'whoosh'], [1.5, 'boom'], [1.5, 'flame'], [1.7, 'sparkle'], [2.1, 'chime', [587, 740, 880, 1175]]], every: [[3, 4.4, 'fire'], [6, 6.7, 'birds']] }),
  tune(84, ['flute', 'cello'], 'D5:2 E5:1 F#5:1 | A5:3 F#5:1 | G5:2 E5:1 B4:1 | C#5:1 E5:1 D5:2', 'D F# G A', FIRE, { cues: [open, [.8, 'thunk'], [1, 'thunk'], [1.2, 'whoosh'], [2.3, 'sparkle'], [2.4, 'chime', [440, 587, 740]]], every: [[1, 5.3, 'waves'], [4, 6.1, 'wind', .7]] }),
  tune(92, ['flute', 'harp'], 'F#4:1 A4:1 D5:2 | E5:1 D5:1 C#5:2 | B4:1 D5:1 F#5:1.5 E5:.5 | D5:1 C#5:1 A4:2', 'D A Bm A', FIRE, { cues: [open, [.5, 'flap'], [1.2, 'thunk'], [2.2, 'chime', [440, 554, 659]], [2.6, 'creak']], every: [[.4, 4.6, 'waves'], [3.4, 5.2, 'birds'], [6, 8.5, 'creak']] }),
  tune(132, ['flute', 'brass'], 'A5:.5 F#5:.5 A5:.5 B5:.5 A5:1 F#5:1 | G5:.5 E5:.5 G5:.5 A5:.5 G5:1 E5:1 | F#5:.5 G5:.5 A5:1 D6:1 A5:1 | B5:.5 A5:.5 G5:.5 E5:.5 D5:2', 'D Em D A', FIRE, { cues: [open, [.4, 'thunk'], [.6, 'thunk'], [.8, 'thunk'], [1, 'thunk'], [1.4, 'flap'], [2.4, 'firework', 1.2], [2.5, 'chime', [587, 740, 880]]], every: [[4, 4.1, 'birds'], [7, 9.3, 'firework', 1.1]] }),
  tune(144, ['brass', 'pluck'], 'E4:.5 E4:.5 G4:1 F#4:.5 E4:.5 B4:1 | A4:.5 G4:.5 F#4:1 D4:1 F#4:1 | E4:.5 G4:.5 B4:1 E5:.5 D5:.5 B4:1 | C5:.5 B4:.5 A4:1 F#4:1 B3:1', 'Em D Em Bm', RIDE, { cues: [open, [.8, 'whoosh'], [1.3, 'thunk', .9], [1.9, 'thunk', .4], [2.5, 'thunk', .7], [2.5, 'thunk', .2]], every: [[3.1, 1.27, 'thunk', .8], [3.7, 1.9, 'thunk', .3], [5, 3.3, 'whoosh']] }),
  tune(116, ['brass', 'strings'], 'A4:.5 A4:.5 D5:1.5 E5:.5 F#5:1 | G5:1 F#5:.5 E5:.5 D5:2 | B4:.5 D5:.5 G5:1.5 F#5:.5 E5:1 | F#5:.5 E5:.5 C#5:1 D5:2', 'D G G D', 'timpani:march:.6 strings:hold:.5 tap:clap:.3 bass:root:.4', { at: .6, cues: [open, [.4, 'hooves'], [1.1, 'hooves'], [1.7, 'neigh'], [2.1, 'flap'], [2.3, 'trumpet'], [2.4, 'sparkle']], every: [[3, 1.4, 'hooves', .4], [5, 7.7, 'trumpet'], [4, 3.7, 'flap']] }),
  tune(138, ['brass', 'cello'], 'B4:1 E5:1 D5:.5 B4:.5 G4:1 | A4:1 C5:1 B4:2 | G4:.5 A4:.5 B4:1 E5:1 F#5:1 | G5:.5 F#5:.5 D5:1 E5:2', 'Em Am Em Em', RIDE, { cues: [open, [.4, 'steps'], [1.5, 'thunk', .8], [1.9, 'whoosh'], [2.3, 'boom'], [2.35, 'thunk', .2]], every: [[3.2, 1.7, 'thunk', .5], [4.1, 2.3, 'thunk', .9], [4, 5.1, 'wind', .8]] }),
  tune(152, ['pluck', 'flute'], 'D5:.5 E5:.5 F#5:.5 G5:.5 A5:.5 B5:.5 C#6:.5 D6:.5 | C#6:.5 B5:.5 A5:.5 G5:.5 F#5:1 A5:1 | B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 G5:.5 A5:.5 B5:.5 | A5:.5 G5:.5 E5:.5 C#5:.5 D5:2', 'D A G D', RIDE, { cues: [open, [.6, 'whoosh'], [.9, 'whoosh'], [1.2, 'whoosh'], [1.5, 'whoosh'], [1.8, 'whoosh'], [2.2, 'thunk', .6], [2.3, 'thunk', .8], [2.4, 'sparkle']], every: [[3.3, 1.3, 'whoosh'], [4, 6.4, 'birds']] }),
  tune(72, ['cello', 'brass'], 'E4:1.5 G4:.5 F#4:1 E4:1 | D4:2 B3:2 | C4:1 E4:1 G4:1.5 A4:.5 | F#4:1 D#4:1 E4:2', 'Em Bm C B', 'timpani:march:.45 pad:hold:.6 bass:root:.35', { cues: [open, [.4, 'steps', .7], [1.2, 'thunk', .1], [1.7, 'stone'], [1.8, 'heart'], [2.6, 'heart']], every: [[3.6, 2.4, 'heart'], [4, 6.2, 'wind'], [7, 9.1, 'creak']] }),
  tune(76, ['cello', 'pluck'], 'A3:1 C4:1 D4:1 C4:1 | A3:1 G3:1 E3:2 | F3:1 A3:1 C4:1 D4:1 | E4:1 D4:1 A3:2', 'Am Em F Am', 'timpani:march:.5 pluck:walk:.35 pad:hold:.5', { cues: [open, [.4, 'steps'], [1.4, 'creak'], [1.9, 'steps'], [2.6, 'chime', [440, 523, 659]]], every: [[3.4, 2.7, 'steps', .8], [5, 5.9, 'creak'], [7, 8.3, 'birds']] }),
  tune(120, ['flute', 'pluck'], 'D5:.5 F#5:.5 A5:1 G5:.5 F#5:.5 E5:1 | F#5:1 D5:.5 E5:.5 F#5:2 | G5:.5 F#5:.5 G5:1 B5:.5 A5:.5 G5:1 | E5:.5 F#5:.5 E5:.5 C#5:.5 D5:2', 'D Bm G A', FIRE, { cues: [open, [.6, 'thunk', .7], [1.4, 'sparkle'], [2.1, 'flame'], [2.2, 'chime', [740, 880, 1175]], [2.8, 'birds']], every: [[3, 6.3, 'wind', .8], [5, 5.4, 'fire'], [7, 7.1, 'birds']] }),
  tune(160, ['brass', 'strings'], 'E5:1 D5:.5 E5:.5 G5:1 E5:1 | F#5:1 D5:1 A4:2 | C5:1 B4:.5 C5:.5 E5:1 G5:1 | F#5:.5 G5:.5 F#5:.5 D#5:.5 E5:2', 'Em D C Em', RIDE, { cues: [open, [.2, 'hooves'], [.8, 'hooves'], [1.3, 'boom'], [1.4, 'neigh'], [1.6, 'flame'], [2, 'trumpet']], every: [[2.6, .9, 'hooves', .6], [5, 4.8, 'fire'], [9, 11.3, 'neigh']] }),
  tune(96, ['strings', 'flute'], 'F#5:1.5 E5:.5 D5:1 A4:1 | B4:1 D5:1 G5:2 | F#5:1 A5:1 G5:.5 F#5:.5 E5:1 | D5:1 E5:1 D5:2', 'D G D G', FIRE, { cues: [open, [.9, 'thunk', .5], [1.7, 'chime', [370, 440, 587]], [2.1, 'flame'], [2.4, 'purr']], every: [[4, 5.6, 'purr'], [3, 5.1, 'fire'], [6, 7.9, 'birds']] }),
  tune(88, ['brass', 'choir'], 'D4:1.5 A4:.5 A4:1 G4:1 | F#4:1 G4:1 A4:2 | B4:1.5 A4:.5 G4:1 E4:1 | F#4:1 E4:1 D4:2', 'D D G D', 'timpani:march:.6 organ:hold:.4 strings:high:.35', { at: .5, cues: [open, [.4, 'stone'], [1.1, 'slam'], [1.9, 'flame'], [1.95, 'boom'], [2.3, 'trumpet']], every: [[2.4, 4.3, 'fire'], [6, 6.6, 'flame'], [9, 8.8, 'hiss']] }),
  // ---- Cups
  tune(76, ['choir', 'flute'], 'C5:2 F5:2 | A5:1.5 G5:.5 F5:2 | D5:1 F5:1 Bb5:2 | A5:1 G5:1 F5:2', 'F Dm Bb F', DEEP, { cues: [open, [.6, 'whoosh'], [1.2, 'flap'], [2.2, 'splash'], [2.25, 'chime', [523, 698, 880, 1047]], [2.6, 'pour']], every: [[4.4, 4.2, 'pour'], [6, 5.3, 'drip'], [8, 7.6, 'flap']] }),
  tune(88, ['flute', 'cello'], 'A4:1 C5:1 F5:1 | E5:2 C5:1 | D5:1 F5:1 A5:1 | G5:1 E5:1 F5:1', 'F C Bb F', 'harp:roll:.5 strings:hold:.45', { cues: [open, [.6, 'steps', .7], [2, 'clink'], [2.03, 'chime', [698, 880]], [2.4, 'heart'], [2.9, 'heart']], every: [[4, 4, 'heart'], [5.2, 6.1, 'clink', 1.2], [7, 5.7, 'birds']] }),
  tune(126, ['flute', 'harp'], 'F5:1 G5:.5 A5:.5 Bb5:1 | A5:1 F5:1 D5:1 | C5:.5 D5:.5 E5:1 G5:1 | F5:1 A5:1 F5:1', 'F Dm C F', 'pluck:strum:.5 cello:root:.4 tap:clap:.3 harp:roll:.35', { cues: [open, [.5, 'steps'], [2.2, 'clink'], [2.24, 'clink', 1.25], [2.28, 'clink', 1.5], [2.4, 'sparkle'], [2.7, 'chime', [698, 880, 1047, 1397]]], every: [[3.6, 3.8, 'birds'], [5.5, 5, 'clink', 1.3]] }),
  tune(62, ['cello', 'flute'], 'D4:2 C4:1 A3:1 | Bb3:3 -:1 | G3:1 A3:1 C4:2 | A3:4', 'Dm Bb C Dm', WATER, { level: 1.3, cues: [open, [.5, 'wind', .7], [1.4, 'whoosh'], [2, 'chime', [440, 587]], [2.7, 'drip']], every: [[4, 5.4, 'birds'], [3, 6.7, 'wind', .6], [6, 4.9, 'drip']] }),
  tune(54, ['lead', 'cello'], 'A4:2 G4:1 F4:1 | E4:3 -:1 | F4:1 D4:1 Bb3:2 | C#4:2 D4:2', 'Dm C Bb Dm', WATER, { level: 1.3, cues: [open, [.5, 'clink', .8], [.8, 'clink', .6], [1.1, 'clink', .7], [1.5, 'pour'], [3, 'chime', [440, 587]]], every: [[2, 4.7, 'waves'], [4, 6.3, 'wind'], [5.4, 5.1, 'drip']] }),
  tune(100, ['box', 'flute'], 'C6:.5 A5:.5 F5:1 G5:.5 A5:.5 | Bb5:1 G5:1 E5:1 | A5:.5 G5:.5 F5:1 D5:1 | E5:.5 G5:.5 F5:2', 'F C Dm F', 'harp:roll:.45 pad:hold:.4', { level: 1.15, cues: [open, [.6, 'steps', .6], [1.5, 'birds'], [2.1, 'sparkle'], [2.2, 'chime', [1047, 1397, 1760]]], every: [[4, 3.9, 'birds'], [6, 9.3, 'bark', 1.3], [5, 6.8, 'sparkle']] }),
  tune(80, ['box', 'choir'], 'F5:1 G#5:1 C6:2 | B5:1 G5:1 D5:2 | Eb5:1 G5:1 Bb5:2 | A5:1 E5:1 C#5:2', 'Fm G Eb A', 'pad:hold:.7 harp:roll:.4', { cues: [open, [.6, 'chime', [523]], [.75, 'chime', [622]], [.9, 'chime', [698]], [1.05, 'chime', [831]], [1.2, 'chime', [932]], [1.35, 'chime', [1047]], [1.5, 'chime', [1245]], [1.7, 'hiss'], [2, 'whoosh']], every: [[3.3, 3.7, 'sparkle'], [5, 6.1, 'hiss'], [4, 7.3, 'wind', .7]] }),
  tune(60, ['cello', 'harp'], 'D4:1 F4:1 A4:2 | G4:1 E4:1 C4:2 | Bb3:1 D4:1 F4:1.5 E4:.5 | D4:4', 'Dm Am Gm Dm', WATER, { level: 1.25, cues: [open, [.3, 'clink', .7], [.55, 'clink', .8], [1, 'steps'], [2.4, 'steps', .8], [3.1, 'chime', [440, 587, 698]]], every: [[4.4, 2.6, 'steps', .5], [2, 5.6, 'waves'], [6, 7.4, 'wind', .8]] }),
  tune(108, ['brass', 'flute'], 'F4:.5 A4:.5 C5:1 A4:.5 C5:.5 F5:1 | E5:.5 D5:.5 C5:1 Bb4:1 G4:1 | A4:.5 Bb4:.5 C5:1 D5:1 F5:1 | E5:.5 G5:.5 E5:1 F5:2', 'F C Bb F', 'pluck:strum:.55 bass:root:.45 harp:roll:.3 tap:clap:.2', { cues: [open, [.4, 'creak'], [.8, 'clink'], [1.1, 'clink', 1.1], [1.4, 'clink', 1.2], [1.7, 'clink', 1.3], [2.5, 'coin'], [2.55, 'chime', [523, 698, 880, 1047]]], every: [[4.2, 5.2, 'clink', 1.2], [6, 6.6, 'sparkle']] }),
  tune(92, ['strings', 'choir'], 'A4:1 C5:1 F5:1.5 G5:.5 | A5:2 F5:1 D5:1 | Bb5:1 A5:1 G5:1 F5:1 | G5:1 E5:1 F5:2', 'F Dm Gm F', DEEP, { cues: [open, [.8, 'whoosh'], [1.2, 'chime', [523, 587, 698, 784, 880, 1047, 1175]], [2.1, 'steps'], [2.9, 'sparkle'], [3, 'heart']], every: [[3.8, 4.1, 'birds'], [5, 8.9, 'bark', 1.25], [4, 6.3, 'pour']] }),
  tune(112, ['flute', 'box'], 'C5:.5 F5:.5 A5:1 G5:.5 E5:.5 C5:1 | D5:.5 F5:.5 Bb5:1 A5:2 | G5:.5 Bb5:.5 A5:.5 G5:.5 F5:1 D5:1 | C5:.5 E5:.5 G5:.5 E5:.5 F5:2', 'F Bb Gm F', WATER, { cues: [open, [.6, 'steps', .6], [1.9, 'splash'], [2, 'bubble'], [2.6, 'bubble'], [2.9, 'sparkle']], every: [[.5, 5, 'waves'], [4, 3.7, 'bubble'], [6.2, 6.1, 'drip']] }),
  tune(80, ['strings', 'flute'], 'F4:1.5 G4:.5 A4:1 C5:1 | Bb4:1 A4:1 G4:2 | A4:1.5 Bb4:.5 C5:1 F5:1 | E5:1 C5:1 F5:2', 'F Gm Dm F', DEEP, { cues: [open, [.6, 'hooves', .5], [1.5, 'hooves', .5], [2, 'chime', [523, 698, 880]], [2.4, 'snort']], every: [[3.2, 2.2, 'hooves', .35], [1, 5.6, 'pour'], [8, 9.7, 'snort']] }),
  tune(66, ['choir', 'harp'], 'D5:2 F5:1 E5:1 | C5:2 A4:2 | Bb4:1 D5:1 G5:2 | F5:1 E5:1 D5:2', 'Dm F Gm Dm', DEEP, { level: 1.1, cues: [open, [1.6, 'chime', [587, 698]], [2, 'bubble'], [2.2, 'chime', [880, 1047, 1397]], [2.6, 'waves']], every: [[.4, 4.9, 'waves'], [5, 6.2, 'drip'], [7, 8.1, 'sparkle']] }),
  tune(70, ['cello', 'choir'], 'F3:2 C4:2 | D4:1.5 C4:.5 Bb3:2 | A3:1 Bb3:1 C4:1 D4:1 | C4:2 F3:2', 'F Bb F F', 'strings:hold:.5 timpani:march:.4 harp:roll:.35', { at: .5, cues: [open, [.3, 'stone'], [1.1, 'splash'], [1.4, 'waves'], [2, 'chime', [349, 523, 698]]], every: [[3, 4.1, 'waves'], [5, 5.7, 'splash'], [7, 8.3, 'creak']] }),
  // ---- Swords
  tune(84, ['bell', 'choir'], 'E5:1 B5:1 G5:2 | A5:1 F#5:1 D5:2 | C5:1 E5:1 A5:2 | G5:1 F#5:1 E5:2', 'Em D Am Em', 'strings:hold:.55 timpani:march:.4 pad:high:.4', { at: 1.4, cues: [open, [.3, 'whoosh'], [1.3, 'shing'], [1.5, 'boom'], [1.7, 'chime', [659, 784, 988, 1319]]], every: [[3.4, 4.6, 'wind'], [5, 5.8, 'shing'], [6.5, 7.1, 'sparkle']] }),
  tune(58, ['lead', 'cello'], 'E4:2 G4:2 | F#4:3 E4:1 | D4:2 F#4:2 | E4:4', 'Em Bm D Em', COLD, { level: 1.4, cues: [open, [1.25, 'shing'], [1.7, 'clink', .8], [1.8, 'chime', [494, 659]]], every: [[.4, 4.8, 'waves'], [4, 6.6, 'drip'], [7, 9.2, 'wind', .6]] }),
  tune(56, ['cello', 'strings'], 'B3:1 E4:1 G4:2 | F#4:1 E4:1 D4:2 | C4:1 E4:1 A4:2 | G4:1 F#4:1 E4:2', 'Em Bm Am Em', 'strings:hold:.5 harp:walk:.4', { level: 1.2, cues: [open, [0, 'rain'], [.9, 'shing'], [.95, 'thunk', .2], [1.5, 'shing'], [1.55, 'thunk', .1], [2.1, 'shing'], [2.15, 'thunder'], [3.6, 'chime', [659, 784, 988]], [4.6, 'sparkle']], every: [[2.8, 2.2, 'heart'], [7, 7.7, 'birds']] }),
  tune(50, ['choir', 'organ'], 'G4:2 B4:2 | A4:2 F#4:2 | E4:2 G4:2 | D4:4', 'G D Em D', 'organ:hold:.35 bell:toll:.3', { level: 1.25, cues: [[0, 'stone'], [.4, 'shing'], [.6, 'shing'], [.8, 'shing'], [1.4, 'chime', [392, 494, 587]], [2.4, 'toll', 1.6]], every: [[4, 11.3, 'toll', 1.6], [6, 7.9, 'birds']] }),
  tune(118, ['brass', 'cello'], 'E4:.5 G4:.5 B4:1 Bb4:.5 A4:.5 G4:1 | F#4:.5 A4:.5 C5:1 B4:2 | E5:.5 D5:.5 B4:1 G4:.5 A4:.5 Bb4:1 | B4:.5 A4:.5 F#4:1 E4:2', 'Em B Em B', 'pluck:strum:.5 bass:root:.45 tap:clap:.3', { cues: [open, [.5, 'steps'], [.8, 'clink', .7], [1.2, 'chain'], [1.4, 'clink', .6], [2, 'shing']], every: [[2, 4.9, 'wind', 1.2], [3, 5.2, 'waves'], [6, 7.6, 'shing']] }),
  tune(68, ['flute', 'cello'], 'G4:1 B4:1 D5:2 | C5:1 B4:1 A4:2 | B4:1 D5:1 G5:1.5 F#5:.5 | E5:1 D5:1 G4:2', 'Em Am G G', 'harp:roll:.45 pad:hold:.6', { cues: [open, [.2, 'waves'], [.7, 'creak'], [1.4, 'splash'], [3, 'chime', [392, 494, 587]]], every: [[2.2, 4.488, 'splash'], [4, 5.9, 'creak'], [5, 6.4, 'birds']] }),
  tune(124, ['pluck', 'flute'], 'E4:.5 -:.5 F#4:.5 -:.5 G4:.5 F#4:.5 E4:1 | B4:.5 -:.5 Bb4:.5 -:.5 A4:1 G4:1 | A4:.5 -:.5 G4:.5 -:.5 F#4:.5 G4:.5 A4:1 | D#5:.5 -:.5 B4:.5 -:.5 E4:2', 'Em G Am B', 'bass:walk:.45 tap:clap:.3 box:toll:.3', { cues: [open, [.2, 'shing'], [.7, 'tick', .7], [1.1, 'tick', .8], [1.5, 'tick', .7], [1.9, 'tick', .8], [2.3, 'tick', .7], [2.85, 'chime', [622, 932]], [3.6, 'clink', .7]], every: [[4.2, 3.4, 'tick', .7], [4.6, 3.4, 'tick', .9], [6, 5.3, 'flap'], [6.25, 3.4, 'chime', [622, 932]]] }),
  tune(60, ['lead', 'bell'], 'B4:2 A#4:1 B4:1 | G4:3 -:1 | A4:1 G4:1 F#4:2 | E4:2 G4:1 B4:1', 'Em C Am Em', COLD, { level: 1.35, cues: [open, [.42, 'thunk', .2], [.54, 'thunk', .3], [.66, 'thunk', .2], [.78, 'thunk', .4], [.9, 'thunk', .3], [1.02, 'thunk', .2], [1.14, 'thunk', .4], [1.26, 'thunk', .1], [3, 'whoosh'], [3.3, 'chime', [659, 784, 988]]], every: [[4, 5.5, 'drip'], [2, 6.1, 'wind', .8], [7, 8.4, 'flap']] }),
  tune(52, ['cello', 'lead'], 'E4:1.5 F4:.5 E4:2 | C4:1.5 B3:.5 A3:2 | D4:1.5 F4:.5 E4:1 D4:1 | B3:2 E4:2', 'Am F Dm E', 'pad:hold:.7 bass:root:.35', { level: 1.2, cues: [[0, 'wind'], [.4, 'shing'], [.95, 'shing'], [1.5, 'shing'], [2.1, 'shing'], [2.5, 'heart'], [5.4, 'chime', [440, 523, 659]]], every: [[3.6, 1.7, 'heart'], [4, 4.6, 'tick', .5], [11, 8.7, 'birds']] }),
  tune(48, ['strings', 'choir'], 'E4:2 D4:1 C4:1 | B3:4 | C4:1 E4:1 A4:2 | G#4:2 B4:2', 'Am Em F E', 'pad:hold:.7 timpani:march:.35', { level: 1.2, cues: [[0, 'rumble'], [.5, 'thunk', .1], [.8, 'thunk', .2], [1.1, 'thunk', .1], [1.4, 'thunk', .2], [1.7, 'thunk', .1], [2.2, 'boom'], [2.9, 'whoosh'], [3.5, 'chime', [440, 554, 659, 880]]], every: [[1, 4.8, 'waves'], [6, 6.9, 'birds'], [3, 7.7, 'wind']] }),
  tune(130, ['flute', 'pluck'], 'B4:.5 E5:.5 G5:.5 E5:.5 F#5:1 D5:1 | E5:.5 G5:.5 B5:.5 G5:.5 A5:2 | C6:.5 B5:.5 A5:.5 G5:.5 F#5:1 A5:1 | G5:.5 F#5:.5 D5:.5 F#5:.5 E5:2', 'Em Em D Em', 'pluck:roll:.4 bass:root:.4 tap:clap:.25', { cues: [open, [.6, 'steps', .7], [1.35, 'shing'], [1.6, 'whoosh'], [2, 'birds']], every: [[.6, 4.2, 'wind', 1.3], [3, 4.3, 'birds'], [5.1, 3.5, 'whoosh']] }),
  tune(168, ['strings', 'brass'], 'E5:.5 F#5:.5 G5:1 F#5:.5 E5:.5 D5:1 | E5:1 B4:1 E5:2 | A5:.5 G5:.5 F#5:1 G5:.5 F#5:.5 E5:1 | D5:.5 C5:.5 B4:1 E5:2', 'Em Em Am B', RIDE, { cues: [open, [.2, 'hooves'], [.7, 'hooves'], [1, 'thunder'], [1.4, 'neigh'], [1.7, 'shing']], every: [[2.2, .8, 'hooves', .6], [2, 4.7, 'wind', 1.4], [7, 8.9, 'whoosh'], [11, 13.1, 'neigh']] }),
  tune(78, ['flute', 'strings'], 'G5:1.5 F#5:.5 E5:2 | D5:1 E5:1 B4:2 | C5:1.5 D5:.5 E5:1 G5:1 | F#5:1 D5:1 G5:2', 'Em G C G', 'pad:hold:.6 harp:walk:.4 choir:high:.25', { cues: [open, [.4, 'stone'], [1.4, 'shing'], [1.8, 'chime', [784, 988, 1175]], [2.2, 'flap']], every: [[2, 5.1, 'wind', .8], [4, 5.7, 'birds'], [6, 6.9, 'flap']] }),
  tune(74, ['brass', 'organ'], 'E4:2 B4:1 A4:1 | G4:1 F#4:1 E4:2 | C4:1 D4:1 E4:1 G4:1 | F#4:2 E4:2', 'Em Em C Bm', 'timpani:march:.55 strings:hold:.5 organ:hold:.3', { at: .4, cues: [open, [.3, 'stone'], [1.7, 'slam'], [1.72, 'shing'], [2, 'toll', 1.6], [2.4, 'chime', [330, 494, 659]]], every: [[6.7, 5, 'toll', 1.6], [3, 5.6, 'wind'], [8, 7.4, 'birds']] }),
  // ---- Pentacles
  tune(92, ['flute', 'cello'], 'G4:1 B4:1 D5:2 | E5:1 D5:1 B4:2 | C5:1 E5:1 G5:1.5 F#5:.5 | E5:1 D5:1 G4:2', 'G Em C G', EARTH, { cues: [open, [.4, 'whoosh'], [.9, 'coin'], [1.6, 'coin'], [1.65, 'chime', [784, 988, 1175, 1568]], [2.1, 'sparkle'], [2.6, 'birds']], every: [[4, 3.9, 'birds'], [6, 6.3, 'coin'], [5, 7.4, 'wind', .6]] }),
  tune(136, ['pluck', 'box'], 'D5:.5 E5:.5 D5:.5 B4:.5 G4:1 B4:1 | C5:.5 D5:.5 C5:.5 A4:.5 F#4:1 A4:1 | B4:.5 C5:.5 D5:.5 G5:.5 E5:1 C5:1 | D5:.5 B4:.5 A4:.5 F#4:.5 G4:2', 'G D C G', FEAST, { cues: [open, [.4, 'steps'], [.9, 'coin'], [1.2, 'coin'], [1.5, 'whoosh'], [2, 'flap']], every: [[2.7, 1.96, 'whoosh'], [1, 4.7, 'waves'], [5, 6.6, 'coin']] }),
  tune(86, ['organ', 'flute'], 'G4:1 A4:.5 B4:.5 D5:2 | C5:1 B4:.5 A4:.5 B4:2 | E5:1 D5:.5 C5:.5 B4:1 G4:1 | A4:1 F#4:1 G4:2', 'G Am Em G', EARTH, { cues: [[0, 'stone'], [.6, 'steps'], [1.3, 'clink', .8], [1.35, 'chime', [784]], [2, 'clink', .8], [2.05, 'chime', [988]], [2.7, 'clink', .8], [2.75, 'chime', [1175, 1568]]], every: [[4, 2.027, 'clink', .7], [5, 6.4, 'stone'], [7, 9.1, 'toll', 2]] }),
  tune(80, ['cello', 'pluck'], 'G3:.5 -:.5 G3:.5 -:.5 Bb3:1 A3:1 | G3:.5 -:.5 D4:.5 -:.5 C4:1 Bb3:1 | Eb4:1 D4:1 C4:1 A3:1 | Bb3:.5 A3:.5 F#3:1 G3:2', 'Gm Gm Cm D', 'pluck:strum:.4 timpani:march:.45 tap:clap:.2', { cues: [open, [.7, 'coin'], [1, 'coin'], [1.2, 'coin'], [1.6, 'thunk', .2], [1.9, 'chain'], [2.6, 'tick', .6]], every: [[4, 7, 'coin'], [3, 2.3, 'tick', .6], [6, 5.7, 'creak']] }),
  tune(56, ['cello', 'bell'], 'E4:1 G4:1 B4:2 | A4:1 G4:1 E4:2 | C4:1 E4:1 G4:1.5 F#4:.5 | E4:4', 'Em Am C Em', 'organ:high:.2 harp:walk:.35 pad:hold:.4', { level: 1.25, cues: [[0, 'wind', 1.3], [.4, 'chime', [523]], [.6, 'chime', [659]], [.8, 'chime', [784]], [1, 'chime', [988]], [1.2, 'chime', [1175]], [1.6, 'snow'], [3.2, 'snow']], every: [[4.6, 4.1, 'wind', 1.2], [4.9, 2.7, 'snow'], [8, 12.1, 'toll', 2]] }),
  tune(94, ['strings', 'flute'], 'B4:1 D5:1 G5:1.5 F#5:.5 | E5:1 C5:1 D5:2 | B4:1 E5:1 D5:1 B4:1 | A4:1 F#4:1 G4:2', 'G C Em G', EARTH, { cues: [open, [.3, 'coin'], [.62, 'coin'], [.94, 'coin'], [1.26, 'coin'], [1.8, 'clink', 1.1], [2, 'coin'], [2.4, 'chime', [587, 784, 988]]], every: [[3.4, 1.62, 'coin'], [5, 5.7, 'clink', 1.2], [4, 6.2, 'birds']] }),
  tune(64, ['flute', 'pluck'], 'D5:2 B4:1 A4:1 | G4:3 -:1 | E4:1 G4:1 C5:2 | B4:1 A4:1 G4:2', 'G Em C G', EARTH, { level: 1.15, cues: [open, [.3, 'whoosh'], [1.3, 'coin'], [1.8, 'coin'], [2.3, 'coin'], [2.8, 'coin'], [3.2, 'chime', [392, 494, 587]]], every: [[4, 4.3, 'birds'], [3, 5.71, 'wind', .7], [7, 9.4, 'coin']] }),
  tune(107, ['pluck', 'flute'], 'G4:.5 G4:.5 B4:.5 G4:.5 D5:1 B4:1 | C5:.5 C5:.5 E5:.5 C5:.5 B4:1 G4:1 | A4:.5 A4:.5 C5:.5 A4:.5 D5:1 F#4:1 | G4:.5 B4:.5 D5:1 G4:2', 'G C D G', FEAST, { at: .6, cues: [open, [1.02, 'clink', .7], [1.58, 'clink', .72], [2.14, 'clink', .7], [2.7, 'clink', .74], [3.26, 'clink', .7], [3.82, 'clink', .76], [4.38, 'chime', [784, 988, 1175]]], every: [[4.94, .56, 'clink', .7], [6, 6.5, 'coin'], [5, 7.3, 'birds']] }),
  tune(98, ['flute', 'strings'], 'G5:1 F#5:.5 E5:.5 D5:2 | E5:1 G5:1 B5:2 | A5:1 G5:.5 E5:.5 D5:1 B4:1 | C5:1 A4:1 G4:2', 'G Em Bm G', 'harp:roll:.4 cello:root:.4 pluck:strum:.3', { cues: [open, [.6, 'coin'], [1.1, 'coin'], [1.5, 'flap'], [2, 'flap'], [2.4, 'chime', [784, 988, 1175]], [2.5, 'sparkle']], every: [[3.6, 3.7, 'birds'], [7.4, 6.98, 'flap'], [5, 8.7, 'coin']] }),
  tune(90, ['strings', 'brass'], 'D5:1 G5:1 B5:1.5 A5:.5 | G5:1 E5:1 C5:2 | D5:.5 E5:.5 G5:1 A5:1 B5:1 | A5:1 F#5:1 G5:2', 'G C G D', 'pluck:strum:.4 cello:root:.45 choir:high:.35 timpani:march:.3', { cues: [[0, 'stone'], [.4, 'coin'], [.76, 'coin'], [1.12, 'coin'], [1.48, 'coin'], [1.84, 'coin'], [2.2, 'bark', 1.2], [2.9, 'chime', [392, 587, 784, 988, 1175]], [3, 'sparkle']], every: [[4.4, 3.8, 'birds'], [7, 9.6, 'bark', 1.2], [6, 5.9, 'sparkle']] }),
  tune(104, ['flute', 'box'], 'B4:.5 D5:.5 G5:1 F#5:.5 G5:.5 A5:1 | B5:1 A5:.5 G5:.5 E5:2 | C5:.5 E5:.5 A5:1 G5:.5 F#5:.5 E5:1 | D5:.5 G5:.5 F#5:.5 A5:.5 G5:2', 'G Em Am G', EARTH, { cues: [open, [.6, 'steps', .7], [1.4, 'whoosh'], [1.9, 'coin'], [2, 'sparkle'], [2.4, 'chime', [784, 988, 1319]]], every: [[3.6, 4, 'birds'], [6, 5.8, 'coin'], [5, 6.7, 'wind', .6]] }),
  tune(66, ['cello', 'brass'], 'G3:1 D4:1 B3:1 D4:1 | C4:1 E4:1 D4:2 | E4:1 D4:1 C4:1 B3:1 | A3:1 D4:1 G3:2', 'G C Am G', 'pluck:walk:.45 timpani:march:.4 pad:hold:.4', { cues: [open, [.2, 'hooves', .6], [1.1, 'hooves', .6], [2, 'hooves', .5], [2.7, 'coin'], [2.9, 'snort']], every: [[5, 5.3, 'birds'], [8, 9.9, 'snort'], [4, 6.1, 'wind', .8]] }),
  tune(82, ['flute', 'harp'], 'D5:1 B4:1 G4:1 | E5:1 C5:1 G4:1 | F#5:1 D5:1 A4:1 | G5:1 D5:1 B4:1', 'G C D G', 'harp:roll:.5 strings:hold:.4 cello:root:.35', { level: 1.1, cues: [open, [.4, 'stone'], [1.9, 'coin'], [2, 'chime', [587, 784, 988]], [2.2, 'flap'], [2.8, 'birds']], every: [[4, 3.6, 'birds'], [6, 6.6, 'purr'], [5, 8.2, 'coin']] }),
  tune(78, ['brass', 'cello'], 'G4:1.5 A4:.5 B4:1 D5:1 | C5:1 B4:1 A4:2 | B4:1.5 C5:.5 D5:1 G5:1 | E5:1 D5:1 G4:2', 'G Am G C', 'organ:hold:.3 timpani:march:.5 pluck:walk:.35 strings:high:.3', { at: .4, cues: [open, [.3, 'stone'], [1.2, 'slam'], [1.6, 'coin'], [2, 'snort'], [2.3, 'chime', [392, 494, 587, 784]], [2.4, 'sparkle']], every: [[4, 6.1, 'coin'], [6, 5.2, 'birds'], [9, 11.4, 'snort']] }),
];

export const MINOR_SCORES = Object.fromEntries(TUNES.map((score, i) => [22 + i, score]));
