// X Wheel of Fortune: the wheel spins and slows; one creature falls as another rises.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#2f6f8f', '#8fd4f0', '#d8f0fa'], bannerAt: 3.0, settleAt: 4.2,
  sounds: [[0.1, 'unfold'], [0.8, 'thunk', .1], [1.1, 'thunk', .3], [1.45, 'thunk', .5], [1.9, 'thunk', .7], [2.5, 'thunk', .9], [2.9, 'chime', [523, 659, 784, 1047]]],
  bursts: [[.8, 300, 470, [C.pale, C.gold, C.white]]],
  build() {
    const wheel = piece(s => {
      s.disc(300, 470, 188, '#c2602a'); s.disc(300, 470, 160, C.gold); s.disc(300, 470, 106, C.wood); s.disc(300, 470, 92, C.cream);
      for (let i = 0; i < 4; i++) { const a = i * .785; s.line([[300 - Math.cos(a) * 92, 470 - Math.sin(a) * 92], [300 + Math.cos(a) * 92, 470 + Math.sin(a) * 92]], C.wood, 11); }
      s.disc(300, 470, 28, C.gold);
      for (let i = 0; i < 8; i++) { const a = i * .785 + .39; s.poly(starPath(300 + Math.cos(a) * 133, 470 + Math.sin(a) * 133, 17, 4, a), C.wine); }
    }, 14);
    const sphinx = piece(s => { s.disc(300, 254, 40, C.deepBlue, 30); s.disc(300, 206, 22, C.skin, 25); s.poly([[276, 200], [284, 176], [316, 176], [324, 200], [340, 238], [316, 214], [316, 190], [284, 190], [284, 214], [260, 238]], C.gold); s.disc(292, 208, 3, C.dark); s.disc(308, 208, 3, C.dark); s.line([[338, 272], [368, 176]], C.silver, 8); s.line([[356, 214], [382, 222]], C.gold, 7); s.disc(276, 280, 17, C.deepBlue, 10); s.disc(324, 280, 17, C.deepBlue, 10); }, 10);
    const snake = piece(s => { s.line([[110, 300], [80, 360], [126, 420], [84, 490], [124, 560], [100, 610]], C.forest, 20); s.disc(112, 296, 20, C.green, 15); s.disc(118, 292, 4, C.pale); s.line([[126, 298], [148, 292]], C.red, 5); }, 9);
    const jackal = piece(s => { s.disc(486, 512, 30, '#c2702f', 58); s.disc(480, 438, 30, '#d98a32', 28); s.poly([[460, 420], [456, 374], [480, 412]], '#d98a32'); s.poly([[490, 412], [516, 378], [506, 426]], '#d98a32'); s.poly([[456, 440], [416, 458], [462, 462]], '#eab054'); s.disc(468, 432, 4, C.dark); s.line([[470, 500], [430, 478]], '#d98a32', 14); s.line([[476, 560], [462, 604]], '#c2702f', 16); s.line([[502, 560], [520, 600]], '#c2702f', 16); }, 9);
    // the four winged watchers in the corners: a person, an eagle, a lion and a bull
    const watcher = (x, y, face, hair, dir, extra) => piece(s => { wing(s, x, y + 6, -1, .42, C.gold, C.pale); wing(s, x, y + 6, 1, .42, C.gold, C.pale); s.disc(x, y, 34, hair); s.disc(x, y + 4, 25, face); s.disc(x - 9, y, 4, C.dark); s.disc(x + 9, y, 4, C.dark); extra(s, x, y); cloudShape(s, x, y + 42, .72, C.white); }, 9);
    const watchers = [
      watcher(96, 210, C.skin, C.wheat, -1, (s, x, y) => s.line([[x - 8, y + 16], [x + 8, y + 16]], C.wine, 4)),
      watcher(504, 210, C.white, C.brown, 1, (s, x, y) => s.poly([[x - 9, y + 8], [x + 9, y + 8], [x, y + 28]], C.gold)),
      watcher(96, 724, '#eab054', '#a8501e', -1, (s, x, y) => s.poly([[x - 8, y + 10], [x + 8, y + 10], [x, y + 20]], C.dark)),
      watcher(504, 724, C.stone, C.wood, 1, (s, x, y) => { for (const d of [-1, 1]) s.line([[x + d * 18, y - 22], [x + d * 42, y - 36], [x + d * 40, y - 52]], C.cream, 8); s.disc(x, y + 16, 14, C.skin, 9); }),
    ];
    return (g, u) => {
      rays(g, 300, 470, -u * .1, 'rgba(255,255,255,.2)');
      for (let i = 0; i < 6; i++) { const x = ((u * (12 + i * 4) + i * 190) % 860) - 130, y = 190 + i * 125; g.save(); g.globalAlpha *= .75; dot(g, x, y, 70, C.white, 20); dot(g, x + 40, y - 16, 40, C.white, 22); g.restore(); }
      watchers.forEach((img, i) => { const t = back((u - 1.5 - i * .22) / .5); if (u > 1.5 + i * .22) put(g, img, { px: i % 2 ? 504 : 96, py: i > 1 ? 724 : 210, sx: t, sy: t, y: Math.sin(u * 1.8 + i * 1.5) * 5 }); });
      const drop = back((u - .2) / .7);
      // a fast spin that eases into a slow endless turn
      const turn = 16 * (1 - Math.exp(-Math.max(0, u - .5) / .7)) + u * .22;
      g.save(); g.translate(0, (1 - drop) * -700);
      glow(g, 300, 470, 280, '#fff6c8');
      put(g, wheel, { px: 300, py: 470, a: turn });
      g.restore();
      const cycle = Math.sin(u * .9);
      const down = smooth((u - 1.6) / .9), rise = smooth((u - 1.8) / .9);
      if (u > 1.6) put(g, snake, { x: Math.sin(u * 3) * 4, y: lerp(-420, 40 + cycle * 22, down), px: 110, py: 450 });
      if (u > 1.8) put(g, jackal, { y: lerp(460, -10 - cycle * 22, rise), px: 486, py: 500, a: Math.sin(u * 1.8) * .04 });
      const land = back((u - 2.6) / .5);
      if (u > 2.6) put(g, sphinx, { y: (1 - land) * -320 + Math.sin(u * 2) * 3 });
      motes(g, u, { n: 24, colours: [C.pale, C.white], speed: 20, sway: 30, size: 6, shape: 'star', alpha: smooth((u - 2.4) / .8) });
    };
  },
});
