// V The Hierophant: in the temple he blesses two students and the keys to the teaching cross.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#4a3f4f', '#8d8578', '#b8ae9c'], bannerAt: 2.9, settleAt: 4.0,
  sounds: [[0.1, 'unfold'], [1.0, 'chime', [262, 330, 392]], [1.9, 'chime', [349, 440, 523]], [2.7, 'chime', [392, 494, 587, 784]]],
  bursts: [[2.7, 300, 330, [C.pale, C.white]]],
  build() {
    const columns = piece(s => { for (const x of [86, 514]) { s.poly([[x - 40, 190], [x + 40, 190], [x + 40, 760], [x - 40, 760]], C.stone); for (const d of [-18, 0, 18]) s.line([[x + d, 230], [x + d, 730]], C.grey, 7); s.disc(x, 190, 62, C.grey, 22); s.disc(x, 760, 62, C.grey, 22); } s.line(ringPath(300, 330, 214, 190, Math.PI, 6.2832), C.stone, 34); }, 14);
    const steps = piece(s => { s.poly([[130, 690], [470, 690], [500, 740], [100, 740]], C.stone); s.poly([[100, 740], [500, 740], [540, 800], [60, 800]], C.grey); s.poly([[60, 800], [540, 800], [580, 900], [20, 900]], '#6f675d'); s.poly([[256, 690], [344, 690], [390, 900], [210, 900]], C.wine); }, 12);
    const throne = piece(s => s.poly([[212, 300], [300, 252], [388, 300], [388, 690], [212, 690]], '#6f675d'), 10);
    const pope = piece(s => {
      s.poly([[248, 430], [352, 430], [412, 700], [188, 700]], C.red); s.poly([[276, 430], [324, 430], [336, 700], [264, 700]], C.gold);
      for (const y of [500, 570, 640]) { s.line([[286, y], [314, y]], C.wine, 8); s.line([[300, y - 14], [300, y + 14]], C.wine, 8); }
      s.disc(300, 390, 36, C.skin, 42); s.poly([[270, 404], [330, 404], [316, 446], [300, 458], [284, 446]], C.white);
      s.disc(287, 386, 4, C.dark); s.disc(313, 386, 4, C.dark);
      s.poly([[262, 356], [270, 268], [300, 226], [330, 268], [338, 356]], C.gold); for (const [y, w] of [[344, 40], [308, 33], [272, 26]]) s.line([[300 - w, y], [300 + w, y]], C.pale, 12); s.disc(300, 222, 11, C.red);
      arm(s, [342, 450], [432, 614], C.red, 30); s.line([[432, 640], [432, 420]], C.gold, 9); for (const [y, w] of [[432, 14], [458, 22], [484, 30]]) s.line([[432 - w, y], [432 + w, y]], C.gold, 9);
    }, 12);
    const blessing = piece(s => { arm(s, [258, 450], [186, 396], C.red, 30); s.line([[184, 392], [180, 352]], C.skin, 9); s.line([[195, 392], [198, 354]], C.skin, 9); }, 8);
    const student = (x, dir, robe) => piece(s => { s.poly([[x - 40, 690], [x + 40, 690], [x + 66, 826], [x - 66, 826]], robe); s.disc(x, 656, 32, C.skin, 34); s.disc(x, 652, 33, C.brown, 31); s.disc(x, 640, 13, C.skin); arm(s, [x + dir * 24, 708], [x + dir * 56, 690], robe, 18); }, 12);
    const left = student(128, 1, C.white), right = student(472, -1, C.green);
    const key = colour => piece(s => { s.line([[300, 690], [300, 820]], colour, 14); s.line(ringPath(300, 668, 24), colour, 12); s.line([[300, 800], [330, 800]], colour, 12); s.line([[300, 776], [322, 776]], colour, 12); }, 8);
    const goldKey = key(C.gold), silverKey = key(C.silver);
    return (g, u) => {
      glow(g, 300, 330, 300, '#fff3cf', smooth((u - 1.8) / .9));
      rays(g, 300, 330, u * .06, `rgba(255,238,190,${.13 * smooth((u - 2) / .8)})`, 12);
      const up = ease(u / .8);
      g.drawImage(columns, 0, (1 - up) * 620); g.drawImage(throne, 0, (1 - up) * 640); g.drawImage(steps, 0, (1 - up) * 300);
      const here = smooth((u - .8) / .8);
      g.save(); g.globalAlpha *= here; g.translate(0, (1 - here) * 40 + Math.sin(u * 1.4) * 2);
      g.drawImage(pope, 0, 0); put(g, blessing, { px: 258, py: 450, a: lerp(-1.2, 0, back((u - 1.8) / .6)) + Math.sin(u * 2) * .025 });
      g.restore();
      for (const [key2, dir] of [[goldKey, -1], [silverKey, 1]]) { const k = back((u - 2.5) / .6); if (u > 2.5) put(g, key2, { px: 300, py: 744, x: dir * (1 - k) * 380, a: dir * (.7 + Math.sin(u * 1.7) * .05) }); }
      for (const [img, dir, d] of [[left, -1, 1.3], [right, 1, 1.6]]) g.drawImage(img, dir * (1 - ease((u - d) / .7)) * 260, Math.sin(u * 1.2 + dir) * 3);
      for (const x of [86, 514]) { const lit = back((u - 1.2) / .4); if (u > 1.2) { glow(g, x, 560, 80 + Math.sin(u * 9 + x) * 6, '#ffd98a', .8); g.fillStyle = C.cream; g.fillRect(x - 9, 570, 18, 56); flame(g, x, 572, lit, u, x); } }
      motes(g, u, { n: 24, colours: [C.pale, C.white], speed: -22, size: 3.5, alpha: here });
    };
  },
});
