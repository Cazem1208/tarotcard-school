// I The Magician: one hand to the sky, one to the earth, and the four tools answer.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#f2b45a', '#f7d265', '#e8a23c'], bannerAt: 2.7, settleAt: 3.8,
  sounds: [[0.1, 'unfold'], [0.9, 'chime', [523]], [1.2, 'chime', [659]], [1.5, 'chime', [784]], [1.8, 'chime', [988]], [2.4, 'slam']],
  bursts: [[2.4, 300, 250, [C.white, C.pale, C.red]]], shakes: [[2.4, .5, 16]], flashes: [2.4],
  build() {
    const bower = piece(s => { for (let i = 0; i < 16; i++) { const x = 20 + i * 38; s.disc(x, 150 + rnd(i) * 40, 30, C.forest); s.disc(x + 10, 168 + rnd(i + 2) * 46, 13, i % 2 ? C.red : C.white); } }, 10);
    const body = piece(s => {
      person(s, 300, 720, 470, { robe: C.white, trim: C.white, hair: C.dark });
      s.poly([[238, 402], [280, 398], [262, 718], [178, 718]], C.red); s.poly([[320, 398], [362, 402], [422, 718], [338, 718]], C.red);
      s.line([[240, 520], [360, 520]], C.gold, 16);
    }, 12);
    const upArm = piece(s => { arm(s, [350, 420], [424, 270], C.red, 36); s.line([[424, 300], [428, 196]], C.white, 15); s.disc(424, 296, 9, C.gold); s.disc(429, 196, 9, C.gold); }, 9);
    const downArm = piece(s => { arm(s, [250, 420], [166, 548], C.red, 36); s.line([[166, 548], [142, 596]], C.skin, 10); }, 9);
    const table = piece(s => { s.poly([[84, 626], [516, 626], [494, 668], [106, 668]], C.wood); s.line([[128, 664], [112, 808]], C.brown, 24); s.line([[472, 664], [488, 808]], C.brown, 24); s.poly([[84, 620], [516, 620], [516, 634], [84, 634]], C.gold); }, 14);
    const tools = [
      piece(s => { s.poly([[104, 510], [184, 510], [164, 566], [124, 566]], C.gold); s.line([[144, 562], [144, 600]], C.gold, 13); s.disc(144, 608, 30, C.pale, 11); }),
      piece(s => { s.poly([[222, 610], [216, 484], [232, 458], [248, 484], [242, 610]], C.silver); s.line([[200, 584], [264, 584]], C.gold, 12); s.line([[232, 590], [232, 618]], C.wood, 14); }),
      piece(s => { s.disc(372, 564, 46, C.gold); s.line(ringPath(372, 564, 34), C.brown, 5); s.line(starPath(372, 564, 30, 5).filter((_, i) => i % 2 === 0).map((p, i, a) => a[(i * 2) % 5]).concat([[372, 534]]), C.brown, 5); }),
      piece(s => { s.line([[452, 610], [470, 470]], C.wood, 17); for (const [x, y] of [[462, 500], [480, 478], [466, 462]]) s.disc(x, y, 12, C.green, 8); }),
    ];
    const at = [[144, 560], [232, 540], [372, 564], [462, 540]];
    const flowers = piece(s => { for (let i = 0; i < 13; i++) { const x = 24 + i * 46, y = 790 + rnd(i + 4) * 34; s.line([[x, y], [x, 860]], C.forest, 7); s.disc(x, y, 18, i % 2 ? C.red : C.white); s.disc(x, y, 6, C.gold); } }, 9);
    return (g, u) => {
      const beam = smooth((u - 2.3) / .3);
      rays(g, 300, 300, u * .15, 'rgba(255,255,255,.14)');
      if (beam > 0) { fill(g, [[404, 130], [452, 130], [436, 200], [420, 200]], 'rgba(255,255,255,.8)'); glow(g, 429, 200, 130 * beam + Math.sin(u * 5) * 8, '#fffbe0'); }
      g.drawImage(bower, 0, 0);
      const rise = ease(u / .8);
      g.save(); g.translate(0, (1 - rise) * 520 + Math.sin(u * 2) * 3);
      g.drawImage(body, 0, 0);
      put(g, upArm, { px: 350, py: 420, a: lerp(1.9, 0, back((u - 1.9) / .5)) + Math.sin(u * 2.2) * .02 }); put(g, downArm, { px: 250, py: 420 });
      g.restore();
      // the sign for endless power draws itself above his head
      const k = clamp((u - 2.5) / .7);
      if (k > 0) {
        const loop = Array.from({ length: Math.ceil(64 * k) + 1 }, (_, i) => { const a = i / 64 * 6.2832; return [300 + Math.sin(a) * 74, 210 + Math.sin(a * 2) * 24 + Math.sin(u * 2) * 3]; });
        glow(g, 300, 210, 110, '#fff6b0', .6); stroke(g, loop, C.white, 13); stroke(g, loop, C.gold, 7);
      }
      g.drawImage(table, 0, 0);
      tools.forEach((tool, i) => {
        const t = u - (.9 + i * .3); if (t < 0) return;
        const float = smooth((u - 2.6) / .6), y = lerp(-70, 0, back(t / .45)) - float * (20 + Math.sin(u * 2.4 + i * 1.6) * 10);
        glow(g, at[i][0], at[i][1] + y, 90, '#fff6b0', Math.max(1 - t, float * .5));
        put(g, tool, { px: at[i][0], py: at[i][1], y, sx: back(t / .4), sy: back(t / .4) });
      });
      g.drawImage(flowers, 0, 0);
      motes(g, u, { n: 26, colours: [C.white, C.pale], speed: -38, size: 6, shape: 'star', alpha: beam });
    };
  },
});
