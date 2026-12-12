// XIII Death: the rider passes, the old crown falls, and the sun rises behind him.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';
import { SCORES } from '../audio/scores';
import { since } from '../audio/score';

const STRIDE = 6.2832 / 1.3; // one pair of hoofbeats per stride, as the score has it

export const create = story({
  sky: ['#3a3141', '#6f5a6f', '#d4886a'], bannerAt: 3.6, settleAt: 4.8,
  bursts: [[3.2, 150, 790, [C.white, C.pale, '#f7c6cf']]],
  build() {
    const hills = piece(s => { s.poly([[0, 640], [170, 590], [330, 650], [460, 600], [600, 630], [600, 900], [0, 900]], '#4a3f4f'); for (const x of [118, 482]) { s.poly([[x - 34, 640], [x - 30, 500], [x + 30, 500], [x + 34, 640]], '#5c4f61'); s.poly([[x - 38, 500], [x - 38, 474], [x - 20, 474], [x - 20, 488], [x - 8, 488], [x - 8, 474], [x + 8, 474], [x + 8, 488], [x + 20, 488], [x + 20, 474], [x + 38, 474], [x + 38, 500]], '#5c4f61'); } }, 9);
    const ground = piece(s => s.poly([[0, 750], [200, 726], [420, 760], [600, 736], [600, 900], [0, 900]], '#3a3141'), 14);
    const horse = piece(s => {
      s.disc(318, 596, 112, C.white, 66); s.poly([[232, 588], [180, 480], [228, 462], [288, 552]], C.white); s.disc(184, 482, 46, C.white, 30); s.poly([[196, 458], [210, 420], [222, 462]], C.white); s.poly([[216, 460], [272, 540], [238, 520]], C.stone);
      s.disc(168, 478, 6, C.dark); s.line([[146, 494], [186, 500]], C.wine, 6); s.line([[424, 570], [470, 620], [456, 690]], C.stone, 26);
    }, 12);
    const rider = piece(s => {
      s.poly([[286, 420], [356, 420], [384, 586], [272, 586]], C.dark); s.line([[316, 560], [292, 650], [310, 690]], C.dark, 24); s.poly([[290, 682], [336, 690], [292, 700]], C.grey);
      for (const y of [452, 476, 500]) s.line([[298, y], [344, y]], C.stone, 7); s.line([[321, 440], [321, 520]], C.stone, 7);
      s.disc(318, 388, 32, C.cream, 34); s.poly([[300, 412], [336, 412], [330, 432], [306, 432]], C.cream); for (const x of [306, 330]) s.disc(x, 386, 9, C.dark); s.poly([[314, 398], [322, 398], [318, 408]], C.dark);
      s.poly([[284, 376], [292, 348], [344, 348], [354, 380], [340, 364], [298, 364]], C.steel); s.line([[318, 350], [352, 312], [386, 322]], C.red, 10);
      s.line([[298, 448], [250, 500]], C.dark, 19); s.line([[310, 446], [394, 470]], C.dark, 19); s.disc(250, 500, 10, C.cream); s.disc(394, 470, 10, C.cream);
    }, 10);
    const leg = piece(s => { s.line([[300, 620], [292, 700], [300, 752]], C.white, 20); s.disc(300, 756, 14, C.grey, 9); }, 6);
    const pole = piece(s => s.line([[396, 620], [396, 230]], C.wood, 10), 6);
    const crown = piece(s => { s.poly([[96, 740], [90, 690], [118, 712], [138, 678], [158, 712], [186, 690], [180, 740]], C.gold); s.disc(138, 728, 7, C.red); }, 8);
    return (g, u) => {
      // the sun comes up between the towers: an ending, then a new day
      const dawn = smooth((u - 1.6) / 2.2), sy = lerp(690, 500, dawn);
      glow(g, 300, sy, 330, '#ffe0a0', dawn); rays(g, 300, sy, u * .08, `rgba(255,235,190,${.17 * dawn})`); dot(g, 300, sy, 66, C.pale);
      g.drawImage(hills, 0, 0); g.drawImage(ground, 0, 0);
      // he trots in, then keeps walking: the road moves under him, because he never stops
      const ride = ease((u - .3) / 2.0), moving = 1 - ride, x = lerp(520, 0, ride), bob = -Math.abs(Math.sin(u * 8)) * 12 * moving - Math.abs(Math.sin(u * STRIDE)) * 7 * ride;
      for (let i = 0; i < 9; i++) { const tx = (i * 83 + u * 46) % 700 - 50, ty = 776 + rnd(i + 5) * 50; stroke(g, [[tx - 12, ty], [tx - 4, ty - 14], [tx + 2, ty], [tx + 9, ty - 11], [tx + 15, ty]], '#6f5a6f', 4); }
      const neigh = since(SCORES[13], 'neigh', u), rear = neigh < 1.4 ? Math.sin(neigh / 1.4 * Math.PI) : 0;
      g.save(); g.translate(x, bob);
      g.translate(400, 752); g.rotate(rear * .14); g.translate(-400, -752); // he rears as he neighs
      for (const [dx, phase] of [[-50, 0], [-14, 2.2], [70, 1.1], [104, 3.3]]) put(g, leg, { px: 300, py: 620, x: dx, a: Math.sin(u * 8 + phase) * .45 * moving + Math.sin(u * STRIDE + phase) * .27 * ride - (dx < 0 ? rear * .9 : 0) });
      g.drawImage(horse, 0, 0); g.drawImage(pole, 0, 0);
      // the black banner with its white rose
      const wave = i => Math.sin(u * 6 - i * .9) * (4 + i * 2);
      const edge = Array.from({ length: 7 }, (_, i) => i);
      fill(g, [...edge.map(i => [396 + i * 24, 236 + wave(i)]), ...edge.reverse().map(i => [396 + i * 24, 370 + wave(i)])], C.dark);
      const rx = 468, ry = 302 + wave(3);
      for (let i = 0; i < 5; i++) dot(g, rx + Math.cos(i * 1.257 - 1.57) * 24, ry + Math.sin(i * 1.257 - 1.57) * 24, 19, C.white);
      dot(g, rx, ry, 10, C.gold);
      g.drawImage(rider, 0, 0); g.restore();
      // dust at each step, and his breath in the cold
      for (const [fx, late] of [[252, 0], [372, .65]]) { const k = ((u + late) % 1.3) / .9; if (k < 1) for (let i = 0; i < 5; i++) dot(g, fx + x + 30 * k + i * 11 * k, 764 - k * 26 * rnd(i + 2), 6 + 13 * k, `rgba(200,180,190,${.5 * (1 - k)})`); }
      const snort = since(SCORES[13], 'snort', u);
      for (let i = 0; i < 4; i++) { const k = (snort - i * .1) / .9; if (k > 0 && k < 1) dot(g, 148 + x - 70 * k, 496 + bob + 26 * k, 5 + 16 * k, `rgba(240,240,255,${.6 * (1 - k)})`); }
      const fall = clamp((u - 1.7) / .7);
      if (u < 2.9) put(g, crown, { px: 138, py: 712, x: -36 * fall, y: lerp(-22, 68, fall * fall), a: -2.2 * fall, alpha: 1 - clamp((u - 2.5) / .4) });
      // where it lay, something new grows
      const k = clamp((u - 2.8) / .9);
      if (k > 0) {
        const top = 800 - 110 * ease(k);
        stroke(g, [[150, 806], [146, (806 + top) / 2], [152 + Math.sin(u * 2) * 4, top]], C.green, 9);
        for (const d of [-1, 1]) { g.save(); g.translate(148, 770); g.rotate(d * -.6); dot(g, d * 20, 0, 22 * back(k * 2), C.green, 9); g.restore(); }
        const bloom = back((u - 3.4) / .6);
        if (u > 3.4) { glow(g, 152, top, 70 * bloom, '#fff6c8'); for (let i = 0; i < 6; i++) dot(g, 152 + Math.sin(u * 2) * 4 + Math.cos(i * 1.047) * 17 * bloom, top + Math.sin(i * 1.047) * 17 * bloom, 13 * bloom, C.white); dot(g, 152 + Math.sin(u * 2) * 4, top, 9 * bloom, C.gold); }
      }
      motes(g, u, { n: 26, colours: ['#f7b733', '#c2602a', C.white], speed: 30, sway: 34, size: 6, shape: 'petal', alpha: .8 });
    };
  },
});
