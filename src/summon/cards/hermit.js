// IX The Hermit: he climbs alone in the dark, and his lantern lights one step at a time.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#232c4a', '#3a4a6f', '#4f6f8f'], bannerAt: 3.0, settleAt: 4.2,
  sounds: [[0.1, 'unfold'], [0.6, 'thunk', .2], [1.1, 'thunk', .4], [1.6, 'thunk', .6], [2.3, 'chime', [440, 659, 880]]],
  build() {
    const far = piece(s => s.poly([[0, 640], [120, 420], [230, 590], [350, 380], [480, 600], [600, 470], [600, 900], [0, 900]], '#34405f'), 9);
    const peak = piece(s => { s.poly([[0, 900], [110, 760], [230, 700], [330, 580], [420, 640], [520, 720], [600, 760], [600, 900]], C.silver); s.poly([[330, 580], [420, 640], [520, 720], [600, 760], [600, 900], [380, 900], [350, 700]], C.steel); }, 16);
    const hermit = piece(s => {
      s.poly([[268, 360], [330, 352], [368, 590], [226, 594]], '#5a5266'); s.poly([[300, 356], [330, 352], [368, 590], [318, 592]], '#454056');
      s.disc(286, 326, 44, '#5a5266', 50); s.poly([[286, 270], [330, 300], [322, 354], [304, 300]], '#454056');
      s.disc(276, 336, 24, C.skin, 29); s.poly([[256, 346], [296, 346], [290, 424], [276, 446], [262, 420]], C.white); s.line([[260, 326], [272, 330]], C.white, 6); s.line([[284, 330], [296, 326]], C.white, 6); s.disc(266, 336, 3, C.dark); s.disc(289, 336, 3, C.dark);
      arm(s, [320, 390], [356, 470], '#5a5266', 24); s.line([[362, 590], [354, 340]], C.gold, 11);
    }, 12);
    const lamp = piece(s => { s.line(ringPath(178, 328, 15), C.grey, 7); s.poly([[146, 342], [210, 342], [196, 326], [160, 326]], C.dark); s.poly([[142, 344], [214, 344], [200, 434], [156, 434]], C.dark); s.poly([[154, 354], [202, 354], [192, 424], [164, 424]], '#ffe9a0'); s.poly(starPath(178, 388, 26, 6), C.gold); s.poly([[156, 434], [200, 434], [212, 448], [144, 448]], C.dark); }, 9);
    const lampArm = piece(s => arm(s, [262, 392], [180, 322], '#5a5266', 24), 8);
    return (g, u) => {
      for (let i = 0; i < 30; i++) twinkle(g, rnd(i + 70) * 600, 130 + rnd(i + 5) * 260, 2 + 2 * Math.max(0, Math.sin(u * 2 + i)), '#cfd6e4');
      g.drawImage(far, 0, 0); g.drawImage(peak, 0, 0);
      const climb = ease((u - .4) / 1.6), x = lerp(-250, 16, climb), y = lerp(230, 0, climb) - (climb < 1 ? Math.abs(Math.sin(u * 6)) * 10 : Math.sin(u * 1.5) * 2);
      const lit = smooth((u - 2.2) / .6), flicker = 1 + Math.sin(u * 7) * .03 + Math.sin(u * 17) * .02;
      // darkness everywhere the lantern does not reach
      const lx = 178 + x, ly = 388 + y;
      const dark = g.createRadialGradient(lx, ly, 40, lx, ly, lerp(120, 520, lit) * flicker);
      dark.addColorStop(0, 'rgba(8,8,24,0)'); dark.addColorStop(1, 'rgba(8,8,24,.62)');
      g.fillStyle = dark; g.fillRect(-40, -40, 680, 980);
      g.save(); g.translate(x, y); g.drawImage(lampArm, 0, 0); g.drawImage(hermit, 0, 0); g.restore();
      g.save(); g.translate(x, y); put(g, lamp, { px: 178, py: 322, a: Math.sin(u * 2.2) * .07 }); g.restore();
      glow(g, lx, ly, 190 * flicker, 'rgba(255,214,120,.75)', .25 + .75 * lit);
      if (lit > 0) for (let i = 0; i < 8; i++) { const a = i * .785 + u * .25, d = 76 + Math.sin(u * 3 + i) * 10; stroke(g, [[lx + Math.cos(a) * 52, ly + Math.sin(a) * 52], [lx + Math.cos(a) * d * lit, ly + Math.sin(a) * d * lit]], C.pale, 4); }
      // the way ahead shows one step after another
      for (let i = 0; i < 6; i++) { const t = back((u - 2.6 - i * .28) / .4); if (t <= 0) continue; const sx = 250 - i * 38, sy = 720 + i * 20; glow(g, sx, sy, 34 * t, '#ffe9a0'); dot(g, sx, sy, 13 * t, C.pale, 6 * t); }
      motes(g, u, { n: 46, colours: [C.white, C.silver], speed: 36, sway: 22, size: 4 });
    };
  },
});
