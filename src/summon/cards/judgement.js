// XX Judgement: the trumpet sounds, the lids open, and people rise to answer.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#4f6f8f', '#8fd4f0', '#d8f0fa'], bannerAt: 3.5, settleAt: 4.7,
  sounds: [[0.1, 'unfold'], [1.1, 'chime', [392, 523, 659]], [1.4, 'slam'], [2.3, 'thunk', .3], [2.55, 'thunk', .5], [2.8, 'thunk', .7], [3.3, 'chime', [523, 659, 784, 1047]]],
  shakes: [[1.4, .8, 18]], flashes: [1.4],
  build() {
    const ice = piece(s => { s.poly([[0, 660], [80, 470], [150, 580], [240, 440], [330, 590], [430, 480], [520, 570], [600, 450], [600, 900], [0, 900]], C.silver); s.poly([[212, 490], [240, 440], [270, 492], [252, 480], [240, 498], [228, 482]], C.white); s.poly([[56, 522], [80, 470], [112, 522], [94, 510], [80, 530], [68, 512]], C.white); }, 9);
    const sea = piece(s => s.poly([[0, 670], [600, 660], [600, 900], [0, 900]], '#2f7fa8'), 9);
    const angel = piece(s => {
      s.poly([[268, 258], [350, 250], [366, 340], [262, 352]], C.wine); s.disc(318, 226, 32, C.skin, 36);
      s.poly([[288, 222], [292, 190], [320, 178], [350, 192], [356, 224], [374, 274], [346, 244], [336, 204], [300, 206], [286, 260]], C.gold);
      s.disc(306, 228, 4, C.dark); s.line([[292, 244], [304, 248]], '#a4545a', 4);
      s.line([[296, 248], [196, 356]], C.gold, 14); s.poly([[210, 330], [180, 356], [206, 422], [262, 388]], C.pale); s.line([[206, 422], [262, 388]], C.gold, 12);
      arm(s, [286, 286], [248, 296], C.wine, 20); arm(s, [330, 282], [280, 270], C.wine, 20);
    }, 11);
    const flag = piece(s => { s.poly([[252, 312], [336, 300], [342, 374], [280, 386]], C.white); s.line([[292, 310], [296, 378]], C.red, 16); s.line([[262, 346], [336, 338]], C.red, 16); }, 7);
    const wingL = piece(s => wing(s, 276, 286, -1, 1.1, C.red, '#f29a6a'), 9), wingR = piece(s => wing(s, 344, 282, 1, 1.1, C.red, '#f29a6a'), 9);
    const clouds = piece(s => { cloudShape(s, 170, 190, .8, C.white); cloudShape(s, 440, 196, .9, C.white); cloudShape(s, 310, 372, .95, C.cream); }, 10);
    const riser = (x, h, hair, long, skin) => piece(s => { person(s, x, 800, h, { robe: skin, trim: skin, skin: '#f0c8a8', hair, long }); arm(s, [x - h * .12, 800 - h * .62], [x - h * .3, 800 - h * .92], '#f0c8a8', h * .08); arm(s, [x + h * .12, 800 - h * .62], [x + h * .3, 800 - h * .92], '#f0c8a8', h * .08); }, 9);
    const people = [[118, riser(118, 200, C.brown, false, '#c9d6e0'), 2.2], [300, riser(300, 150, C.wheat, false, '#e6ddc8'), 2.75], [482, riser(482, 200, C.wine, true, '#d8c4d0'), 2.45]];
    const coffin = piece(s => { s.poly([[228, 776], [372, 776], [356, 850], [244, 850]], C.wood); s.poly([[228, 776], [372, 776], [368, 794], [232, 794]], C.brown); s.line([[300, 808], [300, 838]], C.gold, 7); s.line([[288, 818], [312, 818]], C.gold, 7); }, 11);
    const lid = piece(s => s.poly([[228, 760], [372, 760], [372, 778], [228, 778]], C.stone), 7);
    return (g, u) => {
      rays(g, 290, 300, u * .08, `rgba(255,250,220,${.12 + .12 * smooth((u - 1.4) / .4)})`);
      g.drawImage(ice, 0, 0); g.drawImage(sea, 0, 0);
      g.drawImage(clouds, Math.sin(u * .6) * 9, 0);
      for (let i = 0; i < 6; i++) stroke(g, Array.from({ length: 16 }, (_, j) => [j * 40, 690 + i * 28 + Math.sin(j + u * 2 + i) * 5]), 'rgba(235,250,255,.45)', 4);
      const down = back((u - .3) / .9), flap = Math.sin(u * 2.6) * .08;
      g.save(); g.translate(0, lerp(-440, 0, down) + Math.sin(u * 1.5) * 5);
      put(g, wingL, { px: 276, py: 286, a: flap }); put(g, wingR, { px: 344, py: 282, a: -flap }); g.drawImage(angel, 0, 0); put(g, flag, { px: 294, py: 310, x: 58, y: 22, sx: .8, sy: .8, a: Math.sin(u * 4) * .05 });
      g.restore();
      // the call goes out in rings from the mouth of the trumpet
      if (u > 1.4) for (let i = 0; i < 4; i++) { const r = ((u - 1.4) * .7 + i / 4) % 1; if ((u - 1.4) * .7 < i / 4) continue; g.strokeStyle = `rgba(255,240,160,${1 - r})`; g.lineWidth = 10 * (1 - r) + 2; g.beginPath(); g.arc(232, 392, 28 + r * 420, .5, 2.6); g.stroke(); }
      for (const [x, img, at] of people) {
        const open = ease((u - at + .25) / .4), up = back((u - at) / .8), dx = x - 300;
        if (u > at) { g.save(); g.beginPath(); g.rect(-40, -40, 680, 832); g.clip(); glow(g, x, 690, 100 * clamp(up), '#fff6b0', .8); g.drawImage(img, 0, lerp(230, 0, up) + Math.sin(u * 2 + x) * 3); g.restore(); }
        g.drawImage(coffin, dx, 0); put(g, lid, { px: 228, py: 778, x: dx - open * 16, y: open * 6, a: -open * 1.9, alpha: 1 - open * .25 });
      }
      motes(g, u, { n: 28, colours: [C.white, C.pale], speed: -40, size: 4.5, shape: 'star', alpha: smooth((u - 2.4) / .8) });
    };
  },
});
