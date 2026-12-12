// The tune of the home table: a slow music-box waltz under a night sky.
import { part } from './score';

export const HOME = {
  bpm: 84, at: .1, cues: [],
  every: [[5, 13, 'sparkle'], [2, 17, 'wind', .45], [8, 11, 'crickets']],
  parts: [
    part('box', .75, `F#5:1 A5:1 D6:1 | C#6:2 A5:1 | B5:1 D6:1 G5:1 | A5:3 | G5:1 B5:1 E5:1 | F#5:2 D5:1 | E5:1 G5:1 C#5:1 | D5:3 |
                     A5:2 F#5:1 | B5:1 A5:1 F#5:1 | G5:2 B5:1 | D6:3 | B5:1 G5:1 E5:1 | A5:2 F#5:1 | G5:1 E5:1 C#5:1 | D5:3`),
    part('harp', .5, `D3:1 A3:1 F#4:1 | A2:1 E3:1 C#4:1 | G2:1 D3:1 B3:1 | D3:1 A3:1 F#4:1 | E3:1 B3:1 G4:1 | B2:1 F#3:1 D4:1 | A2:1 E3:1 C#4:1 | D3:1 A3:1 F#4:1 |
                     D3:1 A3:1 F#4:1 | B2:1 F#3:1 D4:1 | G2:1 D3:1 B3:1 | D3:1 A3:1 F#4:1 | E3:1 B3:1 G4:1 | D3:1 A3:1 F#4:1 | A2:1 E3:1 C#4:1 | D3:1 A3:1 F#4:1`),
    part('pad', .5, 'D4+F#4:6 G3+B3:3 F#3+A3:3 G3+B3:3 F#3+B3:3 E3+A3:3 F#3+A3:3 F#3+A3:6 G3+B3:3 F#3+A3:3 G3+B3:3 F#3+A3:3 E3+A3:3 F#3+A3:3'),
  ],
};
