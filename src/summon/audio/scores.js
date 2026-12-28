// One soundtrack per card: music for its meaning, sounds for its story.
// cues: [second, effect] timed to the picture. every: [first second, gap, effect].
import { part } from './score';
import { MINOR_SCORES } from './minor';

const x = (text, n) => Array(n).fill(text).join(' ');
// `level` lifts the quiet cards and holds back the busy ones, so none is hard to hear or much too loud
const score = (bpm, parts, { at = .2, level = 1, cues = [], every = [] } = {}) => ({ bpm, at, parts: parts.map(([voice, vol, text]) => part(voice, vol * level, text)), cues, every });

export const SCORES = {
  ...MINOR_SCORES,
  // The Fool: a skipping tune for someone who sets out without a care
  0: score(116, [
    ['flute', .9, 'G5:.5 E5:.5 C5:.5 E5:.5 G5:1 A5:1 | G5:.5 E5:.5 D5:.5 E5:.5 C5:2 | F5:.5 A5:.5 C6:1 B5:.5 G5:.5 E5:1 | D5:.5 E5:.5 F5:.5 D5:.5 C5:2'],
    ['pluck', .55, x('C4:1 E4+G4:1 G3:1 E4+G4:1', 2) + ' F3:1 A3+C4:1 C4:1 A3+C4:1 G3:1 B3+D4:1 C4:1 E4+G4:1'],
  ], {
    level: 1.2,
    cues: [[0, 'unfold'], [.3, 'steps'], [.9, 'bark'], [1.6, 'bark'], [2.0, 'stone', 0], [2.1, 'sparkle'], [2.2, 'whoosh']],
    every: [[1, 6.5, 'wind'], [2.6, 4.1, 'birds'], [4.5, 7.3, 'bark']],
  }),
  // The Magician: bright, circling arpeggios as each tool answers
  1: score(96, [
    ['box', .75, 'D5:.5 F#5:.5 A5:.5 C6:.5 B5:.5 A5:.5 F#5:.5 A5:.5 | C5:.5 E5:.5 G5:.5 C6:.5 B5:.5 G5:.5 E5:.5 G5:.5 | G4:.5 B4:.5 D5:.5 G5:.5 F#5:.5 D5:.5 B4:.5 D5:.5 | D5:.5 F#5:.5 A5:.5 D6:.5 C6:.5 A5:.5 F#5:.5 E5:.5'],
    ['pad', .8, 'D3+A3+F#4:4 C3+G3+E4:4 G2+D3+B3:4 D3+A3+F#4:4'],
    ['bass', .5, 'D2:3 A2:1 C2:3 G2:1 G1:3 D2:1 D2:3 A2:1'],
  ], {
    at: .4,
    cues: [[0, 'unfold'], [.9, 'splash'], [1.2, 'shing'], [1.5, 'coin'], [1.8, 'whoosh'], [2.35, 'thunder'], [2.45, 'sparkle'], [2.5, 'chime', [587, 740, 880, 1175]]],
    every: [[5, 4.6, 'sparkle'], [7, 8, 'whoosh']],
  }),
  // The High Priestess: hushed water and a question that is never quite answered
  2: score(58, [
    ['harp', .8, 'E3:1 B3:1 F4:1 B3:1 | E3:1 C4:1 G4:1 C4:1 | D3:1 A3:1 F4:1 A3:1 | E3:1 B3:1 E4:1 B3:1'],
    ['choir', .5, 'E4+B4:4 F4+C5:4 D4+A4:4 E4+B4:4'],
    ['flute', .55, '-:4 -:1 G5:1 F5:2 -:4 B4:2 E5:2'],
  ], {
    level: 1.6,
    cues: [[0, 'stone'], [.6, 'whoosh'], [1.3, 'chime', [392, 466]], [2.2, 'chime', [659, 988]], [2.4, 'waves']],
    every: [[3, 2.7, 'drip'], [4.6, 6.1, 'drip'], [7, 8.5, 'waves']],
  }),
  // The Empress: a lullaby over a garden that keeps growing
  3: score(84, [
    ['flute', .8, 'A4:2 C5:1 F5:2 E5:1 D5:2 Bb4:1 C5:3 A4:2 C5:1 D5:1 F5:1 A5:1 G5:2 E5:1 F5:3'],
    ['strings', .65, 'F3+A3+C4:3 F3+A3+C4:3 Bb2+D4+F4:3 C3+E4+G4:3 F3+A3+C4:3 D3+F4+A4:3 C3+E4+Bb4:3 F3+A3+C4:3'],
    ['harp', .5, 'F2:1 C3:1 A3:1 F2:1 C3:1 A3:1 Bb2:1 F3:1 D4:1 C3:1 G3:1 E4:1 F2:1 C3:1 A3:1 D3:1 A3:1 F4:1 C3:1 G3:1 Bb3:1 F2:1 C3:1 A3:1'],
  ], {
    cues: [[0, 'unfold'], [.9, 'birds'], [1.6, 'sparkle'], [2.1, 'chime', [698, 880, 1047]], [2.6, 'chime', [784, 988, 1175, 1568]]],
    every: [[.5, 5.2, 'pour'], [3.4, 3.9, 'birds'], [6, 9, 'wind', .6]],
  }),
  // The Emperor: a slow march of brass and drums for order and command
  4: score(96, [
    ['brass', .85, 'D4:1.5 D4:.5 F4:1 A4:1 | G4:1.5 F4:.5 E4:2 | D4:1.5 D4:.5 Bb4:1 A4:1 | G4:1 C#4:1 D4:2'],
    ['timpani', .75, x('D2:1 -:1 A1:.5 A1:.5 D2:1', 4)],
    ['tap', .45, x('C6:1 C6:.5 C6:.5 C6:1 C6:.25 C6:.25 C6:.5', 4)],
    ['cello', .65, 'D3:2 A3:2 C3:2 G3:2 Bb2:2 F3:2 A2:2 D3:2'],
  ], {
    at: 1.3,
    cues: [[0, 'unfold'], [.15, 'stone'], [.75, 'slam'], [.8, 'shing'], [1.0, 'trumpet'], [1.1, 'flap']],
    every: [[4, 6.7, 'flame'], [6, 5.1, 'flap']],
  }),
  // The Hierophant: a temple hymn, with bells
  5: score(66, [
    ['organ', .8, 'G3+B3+D4:2 C3+E4+G4:2 D3+F#4+A4:2 G3+B3+D4:2 E3+G3+B3:2 C3+E4+G4:2 D3+A3+F#4:2 G3+B3+D4:2'],
    ['choir', .7, 'D5:2 E5:2 D5:2 B4:2 B4:2 C5:2 A4:2 G4:2'],
    ['bass', .4, 'G2:2 C2:2 D2:2 G2:2 E2:2 C2:2 D2:2 G1:2'],
  ], {
    cues: [[0, 'stone'], [.8, 'toll', 1.33], [1.2, 'flame'], [1.3, 'steps'], [1.9, 'toll', 1.5], [2.5, 'clink'], [2.7, 'coin'], [2.75, 'chime', [392, 494, 587, 784]]],
    every: [[9, 7.3, 'toll', 1.33], [4, 4.4, 'fire']],
  }),
  // The Lovers: a waltz for two voices
  6: score(90, [
    ['cello', .85, 'B3:2 D4:1 G4:3 E4:2 C4:1 D4:3 B3:2 G4:1 F#4:1 E4:1 C4:1 D4:2 F#3:1 G3:3'],
    ['harp', .6, x('G3:.5 B3:.5 D4:.5 G4:.5 D4:.5 B3:.5', 2) + ' C3:.5 E3:.5 G3:.5 C4:.5 G3:.5 E3:.5 D3:.5 F#3:.5 A3:.5 D4:.5 A3:.5 F#3:.5 G3:.5 B3:.5 D4:.5 G4:.5 D4:.5 B3:.5 C3:.5 E3:.5 G3:.5 C4:.5 G3:.5 E3:.5 D3:.5 F#3:.5 A3:.5 C4:.5 A3:.5 F#3:.5 G3:.5 B3:.5 D4:.5 G4:.5 D4:.5 B3:.5'],
    ['strings', .45, 'G4+B4:3 B4+D5:3 G4+C5:3 A4+D5:3 G4+B4:3 E4+G4:3 F#4+A4:3 G4+B4:3'],
  ], {
    cues: [[0, 'unfold'], [.8, 'steps'], [1.2, 'flap'], [1.5, 'chime', [587, 740, 880]], [2.5, 'heart'], [2.6, 'sparkle'], [3.1, 'heart']],
    every: [[3.5, 4.8, 'birds'], [5, 3.6, 'heart'], [6, 7, 'flap']],
  }),
  // The Chariot: a galloping drive towards victory
  7: score(138, [
    ['brass', .8, 'E4:1 B4:2 A4:.5 G4:.5 A4:1 F#4:1 D4:2 E4:1 G4:1 B4:1 E5:1 D5:2 B4:2'],
    ['bass', .7, x('E2:.5 E2:.25 E2:.25', 4) + ' ' + x('D2:.5 D2:.25 D2:.25', 4) + ' ' + x('C2:.5 C2:.25 C2:.25', 4) + ' ' + x('B1:.5 B1:.25 B1:.25', 4)],
    ['drum', .7, x('C2:1', 16)],
    ['tap', .4, x('-:.5 C6:.5', 16)],
  ], {
    at: 2.2,
    cues: [[0, 'unfold'], [.5, 'rumble'], [.9, 'growl'], [1.15, 'growl'], [1.8, 'chime', [330, 494]], [2.2, 'slam'], [2.3, 'trumpet'], [2.4, 'whoosh']],
    every: [[2.3, .9, 'hooves', .8], [4, 3.6, 'whoosh'], [2.8, 2.6, 'creak']],
  }),
  // Strength: the roar, and then the quiet that patience brings
  8: score(60, [
    ['cello', .85, 'C4:2 F4:2 E4:1 D4:1 C4:2 D4:2 Bb4:2 A4:4'],
    ['harp', .6, 'F3:1 A3:1 C4:1 A3:1 C3:1 G3:1 E4:1 G3:1 Bb2:1 F3:1 D4:1 F3:1 F3:1 C4:1 A4:1 C4:1'],
    ['strings', .5, 'F3+A3:4 C3+G3:4 Bb2+F3:4 F3+C4:4'],
  ], {
    at: 2.6,
    cues: [[0, 'unfold'], [.2, 'rumble'], [.55, 'growl'], [.95, 'roar'], [1.0, 'boom'], [2.35, 'growl'], [2.7, 'purr'], [3.0, 'chime', [523, 659, 784, 988]], [3.1, 'sparkle']],
    every: [[5.6, 4.3, 'purr'], [8.5, 13, 'growl'], [5, 7.7, 'birds']],
  }),
  // The Hermit: one flute, a long wind, and his own footsteps
  9: score(54, [
    ['flute', .85, 'E5:3 -:1 D5:1 C5:1 A4:2 -:2 C5:1 D5:1 E5:2 A4:2'],
    ['pad', .55, 'A2+E3:8 F2+C3:4 A2+E3:4'],
  ], {
    level: 1.5,
    at: 1.4,
    cues: [[.4, 'snow'], [1.1, 'snow'], [1.9, 'steps', .6], [2.2, 'flame'], [2.3, 'chime', [440, 659, 880]], [2.6, 'drip'], [2.9, 'drip'], [3.2, 'drip'], [3.5, 'drip'], [3.8, 'drip']],
    every: [[0, 4.7, 'wind', 1.2], [6, 9.5, 'snow']],
  }),
  // Wheel of Fortune: a music box that turns and turns
  10: score(132, [
    ['box', .85, 'D5:1 G5:1 Bb5:1 A5:1 F#5:1 D5:1 Eb5:1 G5:1 C6:1 Bb5:2 A5:1 G5:1 Bb5:1 D6:1 C6:1 A5:1 F#5:1 G5:1 D5:1 Bb4:1 G4:3'],
    ['pluck', .5, 'G3:1 Bb3+D4:1 Bb3+D4:1 D3:1 A3+C4:1 A3+C4:1 C3:1 G3+C4:1 G3+C4:1 D3:1 A3+C4:1 A3+C4:1 G3:1 Bb3+D4:1 Bb3+D4:1 D3:1 A3+C4:1 A3+C4:1 G3:1 Bb3+D4:1 Bb3+D4:1 G2:1 Bb3+D4:1 -:1'],
    ['pad', .5, 'G2+D3:6 C3+G3:3 D3+A3:3 G2+D3:6 G2+D3:6'],
  ], {
    at: .9,
    cues: [[0, 'whoosh'], [.75, 'slam'], [.9, 'creak'], ...[.95, 1.03, 1.12, 1.22, 1.34, 1.48, 1.65, 1.86, 2.12, 2.45, 2.9].map((t, i) => [t, 'tick', 1.3 - i * .05]), [1.65, 'hiss'], [2.6, 'chime', [523, 659, 784, 1047]]],
    every: [[3.6, .9, 'tick', .8], [6, 5.3, 'creak'], [8, 9, 'whoosh']],
  }),
  // Justice: measured and grave, until the scales come level
  11: score(68, [
    ['strings', .65, 'D3+A3+F4:4 G3+Bb3+D4:4 A2+A3+C#4:4 D3+A3+F#4:4'],
    ['cello', .75, 'D4:2 F4:2 G4:2 D4:2 E4:2 C#4:2 D4:4'],
    ['timpani', .5, 'D2:4 -:4 A1:4 -:4'],
    ['organ', .35, '-:12 D4+F#4+A4:4'],
  ], {
    cues: [[0, 'stone'], [.8, 'shing'], [1.3, 'clink', .8], [1.9, 'clink', 1], [2.5, 'clink', .9], [3.1, 'slam'], [3.15, 'chime', [587, 740, 880, 1175]]],
    every: [[5.5, 4.4, 'clink', .7], [9, 8.8, 'toll', 1]],
  }),
  // The Hanged Man: time stands still
  12: score(48, [
    ['pad', .9, 'D3+G3+A3:8 C3+F3+G3:8'],
    ['lead', .6, 'A4:4 -:2 C5:2 G4:4 -:4'],
    ['box', .45, '-:2 D6:2 -:4 -:2 F6:2 -:4'],
  ], {
    level: 1.3,
    cues: [[0, 'rumble'], [.8, 'creak'], [1.3, 'whoosh'], [2.6, 'chime', [392, 523]], [3.3, 'chime', [587, 784, 1175]]],
    every: [[3.5, 5.6, 'creak'], [5, 7.1, 'sparkle'], [2, 8, 'wind', .5]],
  }),
  // Death: a lament on the cello, hooves passing, a far bell
  13: score(52, [
    ['cello', 1, 'A3:2 D4:1.5 E4:.5 F4:3 E4:1 D4:1 C4:1 Bb3:2 A3:4'],
    ['strings', .5, 'D3+F3+A3:4 D3+F3+A3:4 G2+D3+Bb3:4 A2+E3+C#4:4'],
    ['choir', .4, '-:8 D4+F4:4 C#4+E4:4'],
    ['bass', .35, 'D2:8 G1:4 A1:4'],
  ], {
    at: .8,
    cues: [[0, 'toll', .75], [.3, 'hooves'], [.95, 'hooves'], [1.55, 'hooves', .8], [2.15, 'hooves', .5], [2.3, 'neigh'], [2.4, 'clink', .6], [3.0, 'snort'], [3.5, 'chime', [392, 494, 587]]],
    every: [[4, 1.3, 'hooves', .4], [9.5, 9.2, 'toll', .75], [1, 6.3, 'wind', .9], [8, 11.5, 'snort'], [15, 19, 'neigh']],
  }),
  // Temperance: two voices that answer each other, and water that never spills
  14: score(76, [
    ['flute', .8, 'E5:1 F#5:1 G5:2 -:4 A5:1 G5:1 E5:2 -:4'],
    ['harp', .75, '-:4 C5:.5 D5:.5 E5:.5 G5:.5 F#5:2 -:4 B4:.5 D5:.5 E5:.5 G5:.5 C5:2'],
    ['pad', .6, 'C3+G3+E4:4 D3+A3+F#4:4 F3+A3+E4:4 C3+G3+D4:4'],
  ], {
    level: 1.5,
    cues: [[0, 'unfold'], [.6, 'flap'], [1.0, 'chime', [523, 784]], [2.0, 'pour'], [2.6, 'splash'], [3.0, 'sparkle']],
    every: [[4.8, 3.1, 'pour'], [6, 4.7, 'drip'], [7.5, 8.3, 'birds']],
  }),
  // The Devil: a low, unresolved pulse with a racing heart
  15: score(70, [
    ['cello', .9, x('C3:.5 C#3:.5 C3:.5 F#3:.5 F3:.5 C#3:.5 C3:1', 4)],
    ['bass', .75, x('C2:1 -:.5 C2:.5 F#1:1 C2:1', 4)],
    ['choir', .45, 'C4+F#4:4 C#4+G4:4 C4+F#4:4 B3+F4:4'],
  ], {
    level: 0.8,
    cues: [[0, 'rumble'], [.75, 'thunder'], [.9, 'roar'], [1.3, 'flame'], [1.9, 'chain'], [2.2, 'chain'], [2.3, 'slam'], [3.1, 'chain'], [3.2, 'chime', [784, 988, 1175]]],
    every: [[2, 1.7, 'heart'], [1.5, 4.3, 'fire'], [5.5, 6.1, 'chain'], [10, 12.5, 'growl']],
  }),
  // The Tower: pounding strings while it rises, storm once it breaks
  16: score(120, [
    ['cello', .85, x('C3:.5', 6) + ' Eb3:.5 D3:.5 ' + x('C3:.5', 6) + ' F3:.5 Eb3:.5 ' + x('Ab2:.5', 6) + ' C3:.5 Bb2:.5 ' + x('G2:.5', 6) + ' B2:.5 D3:.5'],
    ['timpani', .6, 'C2:2 -:2 C2:1 C2:1 -:2 Ab1:2 -:2 G1:.5 G1:.5 G1:.5 G1:.5 G1:2'],
    ['brass', .45, '-:4 C4+Eb4+G4:2 -:2 -:4 B3+D4+G4:4'],
  ], {
    cues: [[4.35, 'crumble'], [4.55, 'boom'], [4.9, 'flame'], [5.3, 'crumble']],
    every: [[.2, 4.4, 'rain'], [1.5, 6.2, 'wind'], [5.2, 3.9, 'fire'], [9, 8.4, 'thunder'], [11.5, 8.4, 'crumble']],
  }),
  // The Star: calm after the storm, water and night insects
  17: score(64, [
    ['harp', .75, 'Eb3:.5 Bb3:.5 G4:.5 Bb3:.5 Eb3:.5 Bb3:.5 G4:.5 Bb3:.5 Ab2:.5 Eb3:.5 C4:.5 Eb3:.5 Ab2:.5 Eb3:.5 C4:.5 Eb3:.5 C3:.5 G3:.5 Eb4:.5 G3:.5 C3:.5 G3:.5 Eb4:.5 G3:.5 Bb2:.5 F3:.5 D4:.5 F3:.5 Bb2:.5 F3:.5 D4:.5 F3:.5'],
    ['bell', .5, 'G5:2 Bb5:2 C6:3 Bb5:1 G5:2 Eb5:2 F5:4'],
    ['pad', .55, 'Eb3+Bb3+G4:4 Ab2+Eb3+C4:4 C3+G3+Eb4:4 Bb2+F3+D4:4'],
  ], {
    level: 1.5,
    at: .5,
    cues: [[0, 'whoosh'], [6, 'birds'], [6.4, 'splash']],
    every: [[1, 2.9, 'crickets'], [7, 3.7, 'pour'], [9, 6.4, 'sparkle'], [13, 11, 'birds']],
  }),
  // The Moon: an uneasy, wavering voice, and animals that will not settle
  18: score(58, [
    ['lead', .8, 'E5:2 F#5:1 G#5:1 Bb5:4 G#5:2 E5:1 D5:1 E5:4'],
    ['pad', .75, 'C3+E3+G#3:8 D3+F#3+Bb3:8'],
    ['harp', .4, x('C4:1 E4:1 G#4:1 Bb4:1', 2) + ' ' + x('D4:1 F#4:1 Bb4:1 G#4:1', 2)],
  ], {
    level: 1.2,
    cues: [[0, 'whoosh'], [1.1, 'bark', .8], [1.75, 'howl', 1], [2.1, 'howl', .76], [2.3, 'bubble'], [2.6, 'splash'], [3.0, 'chime', [440, 554, 698]]],
    every: [[3, 2.6, 'crickets'], [4.5, 3.8, 'bubble'], [9, 9.4, 'howl', 1], [12.5, 13.7, 'howl', .76], [6, 7.2, 'frog'], [1, 8.6, 'wind', .6]],
  }),
  // The Sun: a bright ride-out with everything ringing
  19: score(124, [
    ['flute', .85, 'F#5:.5 A5:.5 D6:1 A5:.5 F#5:.5 A5:1 B5:.5 G5:.5 D5:1 G5:2 F#5:.5 A5:.5 D6:1 E6:.5 D6:.5 C#6:1 D6:2 A5:2'],
    ['pluck', .55, x('D3:.5 D4+F#4+A4:.5', 4) + ' ' + x('G3:.5 D4+G4+B4:.5', 4) + ' ' + x('A2:.5 C#4+E4+A4:.5', 4) + ' ' + x('D3:.5 D4+F#4+A4:.5', 4)],
    ['drum', .45, x('C2:1 -:1', 8)],
    ['tap', .3, x('-:.5 C7:.5', 16)],
    ['brass', .4, '-:4 -:2 D4+G4:2 -:4 D4+F#4+A4:4'],
  ], {
    at: .8,
    cues: [[0, 'unfold'], [.8, 'birds'], [1.0, 'hooves'], [1.55, 'hooves'], [2.1, 'neigh'], [2.2, 'slam'], [2.3, 'trumpet'], [2.35, 'sparkle']],
    every: [[3, 1.1, 'hooves', .35], [4.5, 3.4, 'birds'], [5, 2.9, 'flap'], [11, 14, 'neigh']],
  }),
  // Judgement: the trumpet, then a choir rising with those who answer
  20: score(76, [
    ['choir', .9, 'C4+E4+G4:4 F4+A4+C5:4 G4+B4+D5:4 C4+G4+E5:4'],
    ['brass', .6, 'G4:2 C5:2 A4:2 F4:2 B4:2 D5:2 C5:4'],
    ['strings', .55, 'C3+G3:4 F2+C3:4 G2+D3:4 C3+G3:4'],
    ['timpani', .5, 'C2:4 F2:4 G2:2 G2:1 G2:1 C2:4'],
  ], {
    at: 3.2,
    cues: [[0, 'wind'], [.4, 'flap'], [1.35, 'trumpet'], [1.4, 'boom'], [2.0, 'stone'], [2.25, 'creak'], [2.5, 'stone'], [2.75, 'creak'], [3.3, 'chime', [523, 659, 784, 1047]]],
    every: [[1.5, 4.5, 'waves'], [12, 12.6, 'trumpet'], [6, 5.5, 'sparkle'], [8, 7.4, 'flap']],
  }),
  // The World: the whole journey comes home
  21: score(88, [
    ['strings', .7, 'D3+A3+F#4:4 B2+F#3+D4:4 G2+D3+B3:4 A2+E3+C#4:4'],
    ['bell', .65, 'A5:1 D6:1 F#6:2 F#5:1 B5:1 D6:2 G5:1 B5:1 D6:1 E6:1 E6:2 C#6:2'],
    ['choir', .55, 'F#4+A4:4 D4+F#4:4 G4+B4:4 E4+A4:4'],
    ['harp', .5, 'D3:.5 A3:.5 D4:.5 F#4:.5 A4:.5 F#4:.5 D4:.5 A3:.5 B2:.5 F#3:.5 B3:.5 D4:.5 F#4:.5 D4:.5 B3:.5 F#3:.5 G2:.5 D3:.5 G3:.5 B3:.5 D4:.5 B3:.5 G3:.5 D3:.5 A2:.5 E3:.5 A3:.5 C#4:.5 E4:.5 C#4:.5 A3:.5 E3:.5'],
    ['timpani', .4, 'D2:4 B1:4 G1:4 A1:2 A1:1 A1:1'],
  ], {
    at: 2.6,
    cues: [[0, 'unfold'], [.6, 'chime', [294]], [1.0, 'chime', [370]], [1.4, 'chime', [440]], [1.8, 'chime', [587]], [2.55, 'slam'], [2.65, 'trumpet'], [2.8, 'firework', 1], [3.4, 'firework', 1.3], [3.9, 'firework', .85]],
    every: [[7, 4.3, 'firework', 1.1], [9.5, 6.1, 'firework', .9], [5, 3.3, 'sparkle']],
  }),
};
