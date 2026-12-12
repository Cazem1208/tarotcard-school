// XIV Temperance: water flows patiently between two cups, one foot on land and one in the pool.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#f6c868', '#f7d9a0', '#4f8fae'], bannerAt: 3.0, settleAt: 4.2,
  sounds: [[0.1, 'unfold'], [1.2, 'chime', [392, 494]], [2.0, 'stream'], [3.0, 'chime', [523, 659, 784]]],
  build() {
    const mountains = piece(s => { s.poly([[0, 620], [130, 450], [250, 590], [360, 470], [500, 600], [600, 500], [600, 900], [0, 900]], '#7a9ab0'); }, 8);
    const shore = piece(s => { s.poly([[0, 660], [220, 650], [330, 700], [300, 760], [360, 900], [0, 900]], C.green); s.poly([[0, 660], [70, 650], [90, 620], [150, 655]], C.green); }, 12);
    const irises = piece(s => { for (const [x, y] of [[54, 690], [100, 730], [44, 780], [130, 790]]) { s.line([[x, y], [x - 4, y + 80]], C.forest, 8); s.disc(x - 14, y, 14, C.pale, 9); s.disc(x + 14, y, 14, C.pale, 9); s.disc(x, y - 14, 10, C.gold, 15); } }, 8);
    const angel = piece(s => {
      s.poly([[258, 370], [342, 370], [388, 690], [212, 690]], C.white); s.poly([[286, 370], [314, 370], [320, 690], [280, 690]], '#f7c6cf');
      s.poly([[280, 420], [320, 420], [300, 456]], C.gold);
      s.line([[266, 680], [240, 728]], C.skin, 17); s.line([[334, 680], [358, 748]], C.skin, 17); s.disc(232, 732, 16, C.skin, 9); s.disc(366, 752, 16, C.skin, 9);
      s.disc(300, 322, 35, C.skin, 41); s.poly([[264, 320], [270, 282], [300, 270], [332, 282], [338, 320], [350, 392], [326, 370], [322, 310], [278, 310], [274, 370], [250, 392]], C.wheat);
      for (const x of [287, 313]) s.line([[x - 7, 324], [x, 328], [x + 7, 324]], C.dark, 4); s.line([[290, 342], [300, 346], [310, 342]], '#a4545a', 4);
      s.disc(300, 292, 9, C.gold);
    }, 12);
    const wingL = piece(s => wing(s, 270, 392, -1, 1.12, C.red, '#f29a6a'), 9), wingR = piece(s => wing(s, 330, 392, 1, 1.12, C.red, '#f29a6a'), 9);
    const cupArm = (from, to) => piece(s => { arm(s, from, to, C.white, 24); const [x, y] = to; s.poly([[x - 28, y - 30], [x + 28, y - 30], [x + 13, y + 8], [x - 13, y + 8]], C.gold); s.line([[x, y + 6], [x, y + 28]], C.gold, 9); s.disc(x, y + 32, 20, C.pale, 7); }, 10);
    const high = cupArm([264, 392], [178, 428]), low = cupArm([336, 392], [416, 548]);
    return (g, u) => {
      const sun = smooth((u - 2.2) / 1.0);
      glow(g, 516, 380, 150 * sun, '#fff6b0'); rays(g, 516, 380, u * .15, `rgba(255,240,190,${.16 * sun})`);
      dot(g, 516, 380, 26 * sun, C.pale); if (sun > 0) twinkle(g, 516, 344 - Math.sin(u * 2) * 3, 24 * sun, C.gold, 0, 5);
      g.drawImage(mountains, 0, 0);
      fill(g, [[520, 500], [540, 500], [470, 640], [600, 900], [250, 900], [400, 650]], 'rgba(243,230,198,.75)');
      // the pool, with rings where her foot touches the water
      fill(g, [[0, 700], [600, 690], [600, 900], [0, 900]], '#2f7fa8');
      for (let i = 0; i < 6; i++) stroke(g, Array.from({ length: 11 }, (_, j) => [240 + j * 38, 730 + i * 28 + Math.sin(j + u * 1.6 + i) * 5]), 'rgba(200,240,255,.45)', 4);
      g.drawImage(shore, 0, 0);
      const here = back((u - .3) / .9), float = Math.sin(u * 1.5) * 5;
      g.save(); g.translate(0, lerp(-640, 0, here) + float);
      const open = lerp(.9, 0, back((u - 1.0) / .7)) + Math.sin(u * 2.2) * .05;
      put(g, wingL, { px: 270, py: 392, a: open }); put(g, wingR, { px: 330, py: 392, a: -open });
      glow(g, 300, 320, 110, '#fff6c8', .8);
      g.drawImage(angel, 0, 0); g.drawImage(high, 0, 0); g.drawImage(low, 0, 0);
      const k = clamp((u - 2.0) / .8);
      if (k > 0) {
        const path = Array.from({ length: Math.ceil(30 * k) + 1 }, (_, i) => { const t = i / 30; return [lerp(188, 412, t), lerp(398, 516, t * t) - Math.sin(t * 3.14) * 46 + Math.sin(t * 12 - u * 9) * 3]; });
        stroke(g, path, C.sky, 17);
        g.save(); g.setLineDash([9, 17]); g.lineDashOffset = -u * 90; stroke(g, path, '#eafaff', 6); g.restore();
        if (k >= 1) for (let i = 0; i < 5; i++) { const p = (u * 1.6 + i / 5) % 1; dot(g, 416 + Math.sin(i * 7) * 30 * p, 512 - Math.sin(p * 3.14) * 30 + p * 16, 5 * (1 - p), '#eafaff'); }
      }
      g.restore();
      for (let i = 0; i < 3; i++) { const r = (u * .5 + i / 3) % 1; if (u > 1.3) { g.strokeStyle = `rgba(230,250,255,${1 - r})`; g.lineWidth = 3; g.beginPath(); g.ellipse(368, 756 + float, 18 + r * 80, 5 + r * 24, 0, 0, 7); g.stroke(); } }
      g.drawImage(irises, 0, 0);
      motes(g, u, { n: 20, colours: [C.white, C.pale], speed: -16, size: 4, alpha: smooth((u - 2.6) / .8) });
    };
  },
});
