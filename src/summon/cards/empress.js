// III The Empress: bare ground turns to harvest around her, and twelve stars crown her.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#f2b45a', '#f7cf80', '#c2702f'], bannerAt: 3.0, settleAt: 4.0,
  sounds: [[0.1, 'unfold'], [1.0, 'chime', [392, 494]], [1.8, 'chime', [587, 740]], [2.6, 'chime', [784, 988, 1175]], [2.7, 'stream']],
  bursts: [[2.6, 300, 420, ['#f7c6cf', C.white, C.pale]]],
  build() {
    const woods = piece(s => { for (let i = 0; i < 9; i++) { const x = 20 + i * 72, y = 420 + rnd(i) * 70; s.line([[x, y], [x, 620]], C.brown, 14); s.disc(x, y - 20, 48, i % 2 ? C.forest : C.green, 70); } s.poly([[0, 570], [600, 560], [600, 900], [0, 900]], '#9a7a3a'); }, 12);
    const fall = piece(s => { s.poly([[496, 540], [532, 540], [548, 720], [478, 720]], C.sky); s.poly([[478, 710], [600, 690], [600, 772], [430, 780]], '#2f7fa8'); }, 7);
    const seat = piece(s => { s.poly([[170, 430], [430, 430], [448, 700], [152, 700]], C.red); s.disc(196, 640, 58, C.wine, 44); s.disc(404, 640, 58, C.wine, 44); s.poly([[140, 668], [460, 668], [482, 726], [118, 726]], C.wood); }, 14);
    const empress = piece(s => {
      s.poly([[250, 456], [350, 456], [388, 600], [456, 738], [144, 738], [212, 600]], C.cream);
      for (let i = 0; i < 20; i++) { const x = 190 + rnd(i) * 220, y = 560 + rnd(i + 5) * 165; s.disc(x, y, 9, C.red); s.disc(x, y - 9, 5, C.green); }
      s.disc(300, 408, 38, C.skin, 44); s.poly([[260, 402], [266, 362], [300, 350], [334, 362], [340, 402], [362, 500], [330, 470], [324, 390], [276, 390], [270, 470], [238, 500]], C.wheat);
      s.disc(287, 410, 4, C.dark); s.disc(313, 410, 4, C.dark); s.line([[288, 430], [300, 436], [312, 430]], '#a4545a', 4);
      s.line([[268, 364], [332, 364]], C.gold, 10);
      arm(s, [262, 470], [200, 566], C.cream, 26); arm(s, [338, 470], [412, 520], C.cream, 26); s.line([[412, 530], [426, 430]], C.gold, 9); s.disc(427, 420, 17, C.pale);
    }, 11);
    const shield = piece(s => { s.disc(158, 648, 34, C.gold); s.disc(188, 648, 34, C.gold); s.poly([[126, 662], [220, 662], [173, 732]], C.gold); s.line(ringPath(173, 660, 16), C.wine, 7); s.line([[173, 676], [173, 708]], C.wine, 7); s.line([[159, 692], [187, 692]], C.wine, 7); }, 9);
    return (g, u) => {
      rays(g, 300, 330, u * .08, 'rgba(255,250,220,.15)');
      g.drawImage(woods, 0, 0); g.drawImage(fall, 0, 0);
      for (let i = 0; i < 4; i++) { const y = 545 + ((u * 120 + i * 45) % 170); stroke(g, [[504 + i * 8, y], [504 + i * 8, y + 22]], C.white, 4); }
      const up = ease(u / .8);
      g.save(); g.translate(0, (1 - up) * 500); g.drawImage(seat, 0, 0); g.translate(0, Math.sin(u * 1.5) * 2); g.drawImage(empress, 0, 0); g.drawImage(shield, 0, 0); g.restore();
      for (let i = 0; i < 12; i++) {
        const t = u - (1.6 + i * .09); if (t < 0) continue;
        const a = Math.PI + (i / 11) * Math.PI, x = 300 + Math.cos(a) * 92, y = 372 + Math.sin(a) * 86;
        glow(g, x, y, 24, '#fff6b0'); twinkle(g, x, y, (13 + Math.sin(u * 3 + i) * 2) * back(t / .35), C.white, u * .5, 6);
      }
      // wheat grows stalk by stalk and sways
      for (let i = 0; i < 46; i++) {
        const k = back((u - .8 - rnd(i + 2) * 1.6) / .7); if (k <= 0) continue;
        const x = i * 13.4, h = (60 + rnd(i) * 80) * Math.min(k, 1.1), lean = Math.sin(u * 1.8 + i * .4) * 9 + (rnd(i + 4) - .5) * 18, y = 850 - h;
        stroke(g, [[x, 860], [x + lean, y]], '#b8862f', 5);
        for (let j = 0; j < 4; j++) { dot(g, x + lean - 7, y + j * 12, 5, C.pale, 9); dot(g, x + lean + 7, y + j * 12, 5, C.wheat, 9); }
      }
      motes(g, u, { n: 34, colours: ['#f7c6cf', C.white, '#f29ab0'], speed: 34, sway: 30, size: 6, shape: 'petal', alpha: smooth((u - 2.2) / .8) });
    };
  },
});
