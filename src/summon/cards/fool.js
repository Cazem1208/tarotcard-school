// 0 The Fool: he sets out at sunrise and steps to the cliff edge, trusting, while his dog warns him.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#f7b45a', '#f7d265', '#fbe6a6'], bannerAt: 2.4, settleAt: 3.6,
  sounds: [[0.1, 'unfold'], [0.9, 'chime', [523, 659, 784]], [2.1, 'chime', [784, 988, 1175, 1568]]], bursts: [[2.1, 380, 400, [C.white, C.pale, '#f7c6cf']]],
  build() {
    const farPeaks = piece(s => s.poly([[0, 640], [90, 470], [170, 560], [270, 420], [360, 560], [470, 430], [600, 580], [600, 900], [0, 900]], '#c98a6a'), 10);
    const snow = piece(s => { s.poly([[238, 462], [270, 420], [304, 472], [282, 462], [268, 478], [254, 462]], C.white); s.poly([[440, 466], [470, 430], [504, 470], [484, 464], [470, 478], [458, 462]], C.white); }, 4);
    const cliff = piece(s => { s.poly([[0, 706], [330, 690], [420, 700], [372, 740], [350, 820], [290, 900], [0, 900]], C.wood); s.poly([[0, 700], [330, 684], [424, 698], [330, 716], [0, 732]], C.green); }, 16);
    const fool = piece(s => {
      s.line([[196, 640], [180, 696]], C.gold, 24); s.line([[238, 640], [272, 690]], C.gold, 24);
      s.disc(178, 700, 20, C.wood, 12); s.disc(284, 694, 20, C.wood, 12);
      s.poly([[180, 500], [258, 496], [292, 650], [250, 632], [224, 668], [192, 636], [146, 656]], C.green);
      s.poly([[206, 500], [234, 498], [242, 632], [206, 634]], C.red);
      for (const [x, y] of [[172, 600], [260, 590], [190, 545], [252, 540]]) s.disc(x, y, 9, C.pale);
      s.disc(220, 462, 34, C.skin, 38); s.poly([[186, 462], [190, 420], [232, 408], [260, 440], [236, 432], [204, 446]], C.wheat);
      s.disc(208, 462, 4, C.dark); s.disc(236, 461, 4, C.dark); s.line([[210, 480], [222, 486], [236, 479]], '#a4545a', 4);
      s.poly([[192, 424], [250, 412], [246, 428], [196, 438]], C.red); s.line([[244, 418], [282, 388], [306, 394]], C.red, 10);
    }, 10);
    const bundle = piece(s => { s.line([[206, 530], [106, 414]], C.wood, 11); s.disc(100, 404, 38, C.red, 34); s.poly([[96, 372], [120, 356], [112, 388]], C.red); arm(s, [200, 516], [160, 490], C.green, 22); }, 8);
    const rose = piece(s => { arm(s, [250, 520], [338, 484], C.green, 22); s.line([[336, 486], [348, 440]], C.forest, 6); for (let i = 0; i < 5; i++) s.disc(348 + Math.cos(i * 1.257) * 15, 430 + Math.sin(i * 1.257) * 15, 13, C.white); s.disc(348, 430, 9, C.gold); }, 7);
    const dog = piece(s => {
      s.disc(108, 668, 44, C.white, 26); s.disc(146, 632, 25, C.white, 22); s.poly([[134, 618], [130, 586], [150, 610]], C.white); s.poly([[152, 612], [170, 588], [168, 624]], C.stone);
      s.disc(154, 628, 4, C.dark); s.disc(170, 638, 6, C.dark); for (const x of [78, 100, 128, 142]) s.line([[x, 682], [x + 2, 712]], C.white, 11);
      s.line([[68, 658], [44, 626]], C.white, 12);
    }, 8);
    return (g, u) => {
      const rise = ease(u / 2);
      rays(g, 440, lerp(720, 280, rise), u * .12, 'rgba(255,255,255,.16)');
      dot(g, 440, lerp(720, 280, rise), 74 + Math.sin(u * 2) * 2, C.white);
      g.drawImage(farPeaks, 0, 0); g.drawImage(snow, 0, 0);
      for (let i = 0; i < 3; i++) { const x = ((u * 28 + i * 70) % 700) - 50, y = 190 + i * 30 + Math.sin(u * 2 + i) * 8, f = Math.sin(u * 7 + i) * 8; stroke(g, [[x - 14, y - f], [x, y], [x + 14, y - f]], C.wine, 4); }
      g.drawImage(cliff, 0, 0);
      const walk = ease((u - .2) / 1.8), dx = lerp(-260, 70, walk), step = walk < 1 ? Math.abs(Math.sin(u * 9)) * 14 : 0;
      const sway = Math.sin(u * 2) * .02 + .05 * smooth((u - 2) / .5) * Math.sin(u * 1.3);
      g.save(); g.translate(dx, -step); g.translate(220, 700); g.rotate(sway); g.translate(-220, -700);
      put(g, bundle, { px: 206, py: 530, a: Math.sin(u * 2.4) * .04 }); g.drawImage(fool, 0, 0); put(g, rose, { px: 250, py: 520, a: -.12 * back((u - 2) / .5) + Math.sin(u * 1.8) * .03 });
      g.restore();
      const hop = Math.abs(Math.sin(u * (walk < 1 ? 8 : 4.5))) * 22;
      put(g, dog, { px: 108, py: 700, x: lerp(-160, 96, walk), y: -hop, a: -.12 * Math.sin(u * 4.5) });
      motes(g, u, { n: 22, colours: [C.white, '#f7c6cf'], speed: 26, sway: 40, size: 6, shape: 'petal', alpha: smooth((u - 1.6) / .8) });
    };
  },
});
