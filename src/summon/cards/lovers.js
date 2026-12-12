// VI The Lovers: two walk towards each other under an angel's blessing, and choose.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#8fd4f0', '#f6c868', '#f29a6a'], bannerAt: 3.0, settleAt: 4.1,
  sounds: [[0.1, 'unfold'], [0.9, 'chime', [523, 659]], [1.8, 'chime', [587, 740, 880]], [2.6, 'chime', [659, 831, 988, 1319]]],
  bursts: [[2.6, 300, 600, [C.red, '#f7c6cf', C.white]]],
  build() {
    const mountain = piece(s => { s.poly([[170, 700], [300, 420], [430, 700]], '#8a5a7a'); s.poly([[262, 502], [300, 420], [340, 506], [314, 492], [298, 514], [282, 494]], C.white); }, 8);
    const meadow = piece(s => s.poly([[0, 700], [150, 672], [300, 710], [450, 670], [600, 700], [600, 900], [0, 900]], C.green), 14);
    const tree = (x, fruit) => piece(s => { s.line([[x, 760], [x, 470]], C.brown, 22); for (const [a, b, r] of [[0, 440, 66], [-46, 490, 46], [46, 488, 46], [0, 385, 46]]) s.disc(x + a, b, r, C.forest); for (let i = 0; i < 9; i++) s.disc(x - 60 + rnd(i + x) * 120, 370 + rnd(i + x + 5) * 140, 11, fruit); }, 11);
    const appleTree = tree(70, C.red), flameTree = tree(530, '#f7b733');
    const snake = piece(s => s.line([[70, 700], [52, 668], [88, 640], [54, 606], [86, 578], [72, 552]], '#9ac24a', 12), 6);
    const her = piece(s => person(s, 186, 760, 265, { robe: C.white, trim: '#f29ab0', hair: C.wheat, long: true }), 11);
    const him = piece(s => person(s, 414, 760, 275, { robe: C.sky, trim: C.white, hair: C.brown }), 11);
    const angelBody = piece(s => {
      s.poly([[266, 290], [334, 290], [372, 420], [228, 420]], '#7d4a9a'); s.disc(300, 258, 30, C.skin, 34);
      s.poly([[264, 254], [272, 222], [300, 212], [328, 222], [336, 254], [352, 300], [322, 250], [278, 250], [248, 300]], C.gold);
      arm(s, [272, 306], [204, 372], '#7d4a9a', 22); arm(s, [328, 306], [396, 372], '#7d4a9a', 22);
    }, 10);
    const wingL = piece(s => wing(s, 274, 306, -1, 1.05, C.red, '#f29a6a'), 9), wingR = piece(s => wing(s, 326, 306, 1, 1.05, C.red, '#f29a6a'), 9);
    const clouds = piece(s => { cloudShape(s, 190, 420, 1, C.white); cloudShape(s, 410, 424, 1, C.white); cloudShape(s, 300, 440, .9, C.cream); }, 10);
    return (g, u) => {
      rays(g, 300, 250, u * .12, 'rgba(255,255,255,.22)');
      glow(g, 300, 250, 190, '#fff6b0', smooth((u - 1) / 1));
      g.drawImage(mountain, 0, 0);
      const down = back((u - 1.1) / .9), flap = Math.sin(u * 3) * .09;
      g.save(); g.translate(0, lerp(-430, 0, down) + Math.sin(u * 1.6) * 6);
      put(g, wingL, { px: 274, py: 306, a: flap }); put(g, wingR, { px: 326, py: 306, a: -flap }); g.drawImage(angelBody, 0, 0);
      g.restore();
      const part = ease((u - .9) / .8);
      g.drawImage(clouds, Math.sin(u * .7) * 8, lerp(-150, -42, part));
      g.drawImage(meadow, 0, 0); g.drawImage(appleTree, 0, 0); g.drawImage(snake, Math.sin(u * 2) * 4, 0); g.drawImage(flameTree, 0, 0);
      for (let i = 0; i < 9; i++) flame(g, 476 + rnd(i + 2) * 108, 380 + rnd(i + 4) * 130, .42 * back((u - 1) / .6), u, i);
      const meet = ease((u - .6) / 1.8), bob = meet < 1 ? Math.abs(Math.sin(u * 8)) * 8 : Math.sin(u * 2) * 2;
      g.drawImage(her, lerp(-260, 40, meet), -bob); g.drawImage(him, lerp(260, -40, meet), -bob);
      // the bond: a heart grows where their hands meet
      const love = back((u - 2.5) / .6);
      if (u > 2.5) {
        const s = love * (1 + .08 * Math.sin(u * 5)), y = 548;
        glow(g, 300, y, 100 * s, '#ffd0d8');
        g.save(); g.translate(300, y); g.scale(s, s);
        dot(g, -18, -10, 23, C.red); dot(g, 18, -10, 23, C.red); fill(g, [[-40, -2], [40, -2], [0, 46]], C.red); g.restore();
      }
      motes(g, u, { n: 26, colours: [C.red, '#f7c6cf', C.white], speed: -30, sway: 24, size: 6, shape: 'petal', alpha: smooth((u - 2.6) / .7) });
    };
  },
});
