// IV The Emperor: throne and ruler shoot up from a mountain kingdom, and the sceptre slams.
import { story, piece, fill, glow, rays, dot } from '../scene';
import { clamp, ease, put } from '../paper';

export const create = story({
  sky: ['#4a1638', '#a8372f', '#f2a04a'], bannerAt: 1.1, settleAt: 2.6,
  shakes: [[0, .7, 16], [.75, .55, 24]], flashes: [.75],
  bursts: [[.05, 300, 600, ['#ffe39a']], [.75, 152, 755, ['#f4d476', '#c22f34', '#f3e6c6', '#8f98b3']]],
  build() {
    const farHills = piece(s => s.poly([[0, 610], [70, 420], [130, 500], [215, 330], [300, 520], [395, 345], [470, 495], [535, 405], [600, 560], [600, 900], [0, 900]], '#a4432f'), 14);
    const nearHills = piece(s => s.poly([[0, 560], [55, 500], [150, 650], [250, 590], [350, 640], [455, 575], [545, 480], [600, 540], [600, 900], [0, 900]], '#742b2c'), 18);
    const ground = piece(s => s.poly([[0, 772], [150, 752], [450, 752], [600, 772], [600, 900], [0, 900]], '#4f1d26'), 14);

    const throne = piece(({ poly, disc, line }) => {
      poly([[160, 250], [200, 215], [240, 240], [300, 180], [360, 240], [400, 215], [440, 250], [440, 760], [160, 760]], '#8d8578');
      poly([[182, 268], [300, 212], [418, 268], [418, 730], [182, 730]], '#6f675d');
      for (const x of [172, 428]) {
        disc(x, 252, 40, '#b8ae9c');
        for (const d of [-1, 1]) line([[x + d * 14, 232], [x + d * 46, 226], [x + d * 56, 258], [x + d * 34, 274], [x + d * 30, 254]], '#d9ad55', 12);
        poly([[x - 20, 248], [x + 20, 248], [x, 300]], '#cfc6b2');
        disc(x - 9, 258, 4, '#3b2a20'); disc(x + 9, 258, 4, '#3b2a20');
      }
      poly([[120, 560], [205, 545], [205, 790], [135, 790]], '#9d9486');
      poly([[480, 560], [395, 545], [395, 790], [465, 790]], '#9d9486');
      disc(150, 560, 34, '#c2b8a4'); disc(450, 560, 34, '#c2b8a4');
    }, 16);
    const cape = piece(({ poly }) => {
      poly([[215, 380], [385, 380], [455, 520], [500, 700], [462, 682], [440, 735], [402, 705], [370, 750], [300, 715], [230, 750], [198, 705], [160, 735], [138, 682], [100, 700], [145, 520]], '#7d1630');
      poly([[232, 390], [368, 390], [420, 700], [300, 680], [180, 700]], '#9c1f38');
    }, 14);
    const body = piece(({ poly, disc, mirror }) => {
      for (const flip of [false, true]) {
        const p = pts => flip ? mirror(pts) : pts;
        poly(p([[232, 600], [292, 600], [284, 750], [236, 750]]), '#59617a');
        poly(p([[228, 645], [296, 645], [262, 682]]), '#8f98b3');
        poly(p([[218, 745], [290, 745], [292, 790], [196, 790]]), '#3d4358');
      }
      poly([[228, 395], [372, 395], [398, 640], [300, 668], [202, 640]], '#c22f34');
      poly([[268, 395], [332, 395], [344, 650], [300, 664], [256, 650]], '#d9ad55');
      poly([[282, 395], [318, 395], [322, 645], [300, 652], [278, 645]], '#f0cd7c');
      poly([[226, 540], [374, 540], [378, 572], [222, 572]], '#4a1f28');
      disc(300, 556, 22, '#f0cd7c'); disc(300, 556, 10, '#2f6f8f');
      for (const x of [234, 366]) { disc(x, 408, 46, '#8f98b3', 36); disc(x, 400, 34, '#b9c1d6', 24); disc(x, 400, 8, '#d9ad55'); }
    }, 10);
    const head = piece(({ poly, disc, mirror }) => {
      disc(300, 328, 58, '#e3a878', 66);
      poly([[238, 325], [252, 392], [278, 376], [284, 440], [300, 468], [316, 440], [322, 376], [348, 392], [362, 325], [336, 358], [300, 348], [264, 358]], '#e9e2d3');
      poly([[258, 362], [300, 346], [342, 362], [326, 380], [300, 366], [274, 380]], '#fffaf0');
      poly([[292, 318], [308, 318], [312, 350], [300, 356], [288, 350]], '#cf8f63');
      for (const flip of [false, true]) {
        const p = pts => flip ? mirror(pts) : pts;
        poly(p([[252, 302], [292, 310], [290, 320], [254, 316]]), '#cfc6b2');
        poly(p([[262, 322], [286, 324], [276, 332]]), '#2a1720');
      }
    }, 7);
    const crown = piece(({ poly, disc }) => {
      poly([[238, 286], [230, 200], [265, 242], [300, 172], [335, 242], [370, 200], [362, 286]], '#e8b844');
      poly([[238, 262], [362, 262], [362, 290], [238, 290]], '#f4d476');
      disc(300, 276, 11, '#c0253c'); disc(262, 276, 7, '#2f6f8f'); disc(338, 276, 7, '#2f6f8f');
      for (const [x, y] of [[230, 200], [300, 172], [370, 200]]) disc(x, y, 10, '#f4d476');
    }, 9);
    const orbArm = piece(({ poly, disc, line }) => {
      poly([[352, 410], [395, 405], [448, 530], [415, 555], [368, 490]], '#c22f34');
      poly([[408, 515], [450, 500], [462, 535], [425, 555]], '#d9ad55');
      disc(448, 552, 19, '#e3a878');
      disc(456, 520, 34, '#e8b844'); disc(446, 509, 11, '#fbe6a6');
      line([[423, 522], [489, 518]], '#8a6420', 7); line([[456, 486], [456, 456]], '#e8b844', 9); line([[442, 468], [470, 468]], '#e8b844', 9);
    }, 10);
    // the sceptre arm, pivoting at the shoulder (232, 415)
    const rodArm = piece(({ poly, disc, line }) => {
      line([[152, 300], [152, 735]], '#e8b844', 16);
      disc(152, 270, 34, '#f4d476'); disc(152, 270, 17, '#c0253c');
      poly([[152, 205], [166, 240], [138, 240]], '#f4d476');
      line([[126, 306], [178, 306]], '#e8b844', 12);
      poly([[248, 405], [205, 408], [140, 495], [170, 530], [238, 465]], '#c22f34');
      poly([[134, 484], [178, 516], [160, 540], [126, 512]], '#d9ad55');
      disc(153, 500, 22, '#e3a878');
    }, 12);
    const dais = piece(({ poly }) => {
      poly([[110, 782], [490, 782], [525, 830], [75, 830]], '#b8ae9c');
      poly([[75, 830], [525, 830], [560, 900], [40, 900]], '#8d8578');
    }, 12);

    // the war banners on either side, each with the ram of Aries
    function banner(g, x, u, up) {
      const top = 250 + (1 - up) * 560, wave = i => Math.sin(u * 4 - i * .8 + x) * i * 2.4;
      g.fillStyle = '#e8b844'; g.fillRect(x - 5, top - 30, 10, 640);
      dot(g, x, top - 36, 12, '#f4d476');
      const steps = [0, 1, 2, 3, 4, 5];
      fill(g, [...steps.map(i => [x - 42 + wave(i), top + i * 36]), [x + wave(5), top + 152], ...steps.reverse().map(i => [x + 42 + wave(i), top + i * 36])], '#8d1a30');
      const rx = x + wave(2), ry = top + 74;
      g.strokeStyle = '#f4d476'; g.lineWidth = 8; g.lineCap = 'round';
      for (const d of [-1, 1]) { g.beginPath(); g.arc(rx + d * 14, ry - 8, 14, Math.PI * (d < 0 ? 0 : 1), Math.PI * (d < 0 ? 1.5 : -.5), d > 0); g.stroke(); }
      g.beginPath(); g.moveTo(rx, ry - 8); g.lineTo(rx, ry + 28); g.stroke();
    }

    return (g, u) => {
      glow(g, 300, 330, 320, '#ffd98a', .8);
      rays(g, 300, 330, u * .12, `rgba(255,224,150,${.14 * ease(u)})`);
      dot(g, 300, 330, 150, '#fbdc8a');
      g.drawImage(farHills, 0, 0); g.drawImage(nearHills, 0, 0); g.drawImage(ground, 0, 0);
      const up = ease((u - .9) / .8);
      for (const x of [62, 538]) banner(g, x, u, up);
      const rise = ease(u / .7), wind = Math.sin(u * 4);
      g.save(); g.translate(0, Math.round(20 + 640 * (1 - rise) + Math.sin(u * 2.2) * 4));
      put(g, throne); put(g, cape, { sx: 1.04 + wind * .035, a: wind * .012, py: 390 }); put(g, body); put(g, head);
      put(g, crown, { y: -Math.sin(Math.PI * clamp((u - .45) / .45)) * 30 });
      put(g, orbArm, { px: 372, py: 420 });
      const raise = ease((u - .3) / .45), drop = clamp((u - .75) / .12), settle = ease((u - 1.3) / .7);
      put(g, rodArm, { px: 232, py: 415, y: -75 * raise * (1 - drop) + 18 * drop * (1 - settle), a: -.2 * raise * (1 - drop) + .1 * drop * (1 - settle) });
      put(g, dais);
      g.restore();
      const k = u - .75;
      if (k > 0) for (const late of [0, .15]) { const r = (k - late) / .8; if (r > 0 && r < 1) { g.strokeStyle = `rgba(255,230,150,${1 - r})`; g.lineWidth = 30 * (1 - r) + 3; g.beginPath(); g.ellipse(152, 775, 60 + 460 * ease(r), 20 + 150 * ease(r), 0, 0, 7); g.stroke(); } }
    };
  },
});
