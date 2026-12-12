// XV The Devil: the figure looms and the chains clank shut, yet they hang loose enough to lift off.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#0d0a1c', '#4a1f28', '#7d1630'], bannerAt: 3.4, settleAt: 4.6,
  sounds: [[0.1, 'rumble'], [0.8, 'thunder'], [1.9, 'thunk', .1], [2.2, 'thunk', .15], [3.2, 'chime', [392, 494, 587, 784]]],
  shakes: [[.8, .8, 22], [1.9, .25, 9], [2.2, .25, 9]], flashes: [.8],
  build() {
    const cave = piece(s => { for (let i = 0; i < 10; i++) { const x = i * 66; s.poly([[x, 130], [x + 70, 130], [x + 34, 180 + rnd(i) * 130]], '#2a1018'); } s.poly([[0, 800], [600, 800], [600, 900], [0, 900]], '#2a1018'); }, 10);
    const block = piece(s => { s.poly([[212, 540], [388, 540], [388, 706], [212, 706]], '#3a3141'); s.poly([[196, 530], [404, 530], [404, 554], [196, 554]], '#5c4f61'); s.line(ringPath(300, 626, 24), C.grey, 11); }, 13);
    const devil = piece(s => {
      s.poly([[236, 340], [364, 340], [392, 470], [352, 540], [248, 540], [208, 470]], '#8a4a2a');
      s.line([[248, 520], [228, 548]], C.brown, 34); s.line([[352, 520], [372, 548]], C.brown, 34);
      s.disc(300, 290, 60, '#a0303c', 64); for (const d of [-1, 1]) { s.line([[300 + d * 40, 248], [300 + d * 86, 204], [300 + d * 66, 156]], C.cream, 24); s.poly([[300 + d * 55, 282], [300 + d * 100, 266], [300 + d * 62, 308]], '#a0303c'); s.poly([[300 + d * 14, 278], [300 + d * 42, 264], [300 + d * 34, 288]], C.pale); s.disc(300 + d * 28, 277, 4, C.dark); }
      s.poly([[282, 312], [318, 312], [300, 330]], '#7d1630'); s.line([[268, 340], [300, 352], [332, 340]], C.dark, 7); s.poly([[286, 348], [314, 348], [300, 396]], C.dark);
      s.poly(starPath(300, 216, 22, 5, Math.PI / 5), C.pale);
      arm(s, [240, 372], [166, 290], '#8a4a2a', 30);
    }, 13);
    const torchArm = piece(s => { arm(s, [360, 372], [438, 472], '#8a4a2a', 30); s.line([[436, 456], [470, 548]], C.wood, 16); }, 9);
    const wingOf = d => piece(s => { const P = pts => pts.map(([a, b]) => [300 + d * a, b]); s.poly(P([[52, 370], [130, 250], [268, 196], [236, 282], [284, 300], [224, 344], [258, 404], [178, 394], [176, 456], [96, 420]]), '#3a2a3a'); for (const [a, b] of [[240, 214], [260, 298], [232, 398]]) s.line(P([[60, 376], [a, b]]), '#5c4a5c', 7); }, 11);
    const wingL = wingOf(-1), wingR = wingOf(1);
    const captive = (x, robe, hair, long) => piece(s => { person(s, x, 812, 230, { robe, trim: C.cream, hair, long }); for (const d of [-1, 1]) s.line([[x + d * 10, 626], [x + d * 24, 598], [x + d * 20, 588]], '#a0303c', 7); }, 11);
    const her = captive(108, '#c2702f', C.wine, true), him = captive(492, C.blue, C.dark, false);
    return (g, u) => {
      glow(g, 300, 330, 310 + Math.sin(u * 3) * 18, '#a0303c', smooth(u / 1.2));
      g.drawImage(cave, 0, 0);
      const loom = back((u - .5) / .8);
      g.save(); g.translate(0, lerp(520, 0, loom) + Math.sin(u * 1.4) * 4);
      const flap = Math.sin(u * 2) * .07; put(g, wingL, { px: 250, py: 370, a: flap }); put(g, wingR, { px: 350, py: 370, a: -flap });
      g.drawImage(devil, 0, 0); g.drawImage(torchArm, 0, 0);
      g.save(); g.translate(470, 556); g.scale(1, -1); flame(g, 0, 0, 1.1, u, 3); g.restore(); // his torch burns downwards
      g.restore();
      g.drawImage(block, 0, 0);
      const come = ease((u - 1.1) / .7);
      g.drawImage(her, -(1 - come) * 260, 0); g.drawImage(him, (1 - come) * 260, 0);
      // chains: they drop on, sway, then visibly sit loose around the neck
      const free = smooth((u - 3.0) / .9);
      for (const [x, d, at] of [[108, -1, 1.9], [492, 1, 2.2]]) {
        const k = clamp((u - at) / .25); if (u < at) continue;
        const neck = [x, 658 - (1 - k) * 260], sag = 66 + Math.sin(u * 2.4 + d) * 8;
        for (let i = 0; i <= 11; i++) { const t = i / 11, px = lerp(300 + d * 22, neck[0], t * k), py = lerp(628, neck[1] + 8, t) + Math.sin(t * 3.14) * sag; g.strokeStyle = C.silver; g.lineWidth = 5; g.beginPath(); g.ellipse(px, py, i % 2 ? 7 : 11, i % 2 ? 11 : 7, 0, 0, 7); g.stroke(); }
        // the collar is far wider than the neck it holds
        g.strokeStyle = C.silver; g.lineWidth = 6; g.beginPath(); g.ellipse(neck[0], neck[1] + free * 8, 26 + free * 20, 7 + free * 5, d * free * .14, 0, 7); g.stroke();
        if (free > 0) { twinkle(g, neck[0] - d * 52, neck[1] - 6, (13 + Math.sin(u * 5) * 4) * free, C.white); twinkle(g, neck[0] + d * 46, neck[1] + 26, (9 + Math.sin(u * 4 + 2) * 3) * free, C.pale); }
      }
      motes(g, u, { n: 34, colours: ['#e8542a', '#f7b733'], speed: -52, sway: 20, size: 4, alpha: smooth(u / 1.5) });
    };
  },
});
