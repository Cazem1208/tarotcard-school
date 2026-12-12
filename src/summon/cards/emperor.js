// IV The Emperor: throne and ruler shoot up, the sceptre slams.
import { W, H, FACE_W, FACE_H, clamp, ease, sheet, makePiece, put, dusk } from '../paper';

export function create() {
  let g;
  const sky = makePiece((c, { poly, disc, line, mirror }) => {
    const s = c.createLinearGradient(0, 0, 0, H);
    s.addColorStop(0, '#5b1f3f'); s.addColorStop(0.5, '#d4603a'); s.addColorStop(1, '#f2b45a');
    c.fillStyle = s; c.fillRect(0, 0, W, H);
    disc(300, 310, 190, '#f6c868'); disc(300, 310, 140, '#fbdc8a');
  }, 0);
  const farHills = makePiece((c, { poly, disc, line }) => poly([[0, 610], [70, 420], [130, 500], [215, 330], [300, 520], [395, 345], [470, 495], [535, 405], [600, 560], [600, 900], [0, 900]], '#a4432f'), 14);
  const nearHills = makePiece((c, { poly, disc, line }) => poly([[0, 560], [55, 500], [150, 650], [250, 590], [350, 640], [455, 575], [545, 480], [600, 540], [600, 900], [0, 900]], '#742b2c'), 18);

  const throne = makePiece((c, { poly, disc, line, mirror }) => {
    poly([[160, 250], [200, 215], [240, 240], [300, 180], [360, 240], [400, 215], [440, 250], [440, 760], [160, 760]], '#8d8578');
    poly([[182, 268], [300, 212], [418, 268], [418, 730], [182, 730]], '#6f675d');
    for (const x of [172, 428]) {
      disc(x, 252, 40, '#b8ae9c');
      for (const s of [-1, 1]) { line([[x + s * 14, 232], [x + s * 46, 226], [x + s * 56, 258], [x + s * 34, 274], [x + s * 30, 254]], '#d9ad55', 12); }
      poly([[x - 20, 248], [x + 20, 248], [x, 300]], '#cfc6b2');
      disc(x - 9, 258, 4, '#3b2a20'); disc(x + 9, 258, 4, '#3b2a20');
    }
    poly([[120, 560], [205, 545], [205, 790], [135, 790]], '#9d9486');
    poly([[480, 560], [395, 545], [395, 790], [465, 790]], '#9d9486');
    disc(150, 560, 34, '#c2b8a4'); disc(450, 560, 34, '#c2b8a4');
  }, 16);

  const cape = makePiece((c, { poly, disc, line, mirror }) => {
    poly([[215, 380], [385, 380], [455, 520], [500, 700], [462, 682], [440, 735], [402, 705], [370, 750], [300, 715], [230, 750], [198, 705], [160, 735], [138, 682], [100, 700], [145, 520]], '#7d1630');
    poly([[232, 390], [368, 390], [420, 700], [300, 680], [180, 700]], '#9c1f38');
  }, 14);

  const body = makePiece((c, { poly, disc, line, mirror }) => {
    for (const s of [false, true]) {
      const p = pts => s ? mirror(pts) : pts;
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

  const head = makePiece((c, { poly, disc, line, mirror }) => {
    disc(300, 328, 58, '#e3a878', 66);
    poly([[238, 325], [252, 392], [278, 376], [284, 440], [300, 468], [316, 440], [322, 376], [348, 392], [362, 325], [336, 358], [300, 348], [264, 358]], '#e9e2d3');
    poly([[258, 362], [300, 346], [342, 362], [326, 380], [300, 366], [274, 380]], '#fffaf0');
    poly([[292, 318], [308, 318], [312, 350], [300, 356], [288, 350]], '#cf8f63');
    for (const s of [false, true]) {
      const p = pts => s ? mirror(pts) : pts;
      poly(p([[252, 302], [292, 310], [290, 320], [254, 316]]), '#cfc6b2');
      poly(p([[262, 322], [286, 324], [276, 332]]), '#2a1720');
    }
  }, 7);
  const crown = makePiece((c, { poly, disc, line, mirror }) => {
    poly([[238, 286], [230, 200], [265, 242], [300, 172], [335, 242], [370, 200], [362, 286]], '#e8b844');
    poly([[238, 262], [362, 262], [362, 290], [238, 290]], '#f4d476');
    disc(300, 276, 11, '#c0253c'); disc(262, 276, 7, '#2f6f8f'); disc(338, 276, 7, '#2f6f8f');
    for (const [x, y] of [[230, 200], [300, 172], [370, 200]]) disc(x, y, 10, '#f4d476');
  }, 9);

  const orbArm = makePiece((c, { poly, disc, line, mirror }) => {
    poly([[352, 410], [395, 405], [448, 530], [415, 555], [368, 490]], '#c22f34');
    poly([[408, 515], [450, 500], [462, 535], [425, 555]], '#d9ad55');
    disc(448, 552, 19, '#e3a878');
    disc(456, 520, 34, '#e8b844'); disc(446, 509, 11, '#fbe6a6');
    line([[423, 522], [489, 518]], '#8a6420', 7); line([[456, 486], [456, 456]], '#e8b844', 9); line([[442, 468], [470, 468]], '#e8b844', 9);
  }, 10);

  // sceptre arm, pivoting at the shoulder (232, 415)
  const rodArm = makePiece((c, { poly, disc, line, mirror }) => {
    line([[152, 300], [152, 735]], '#e8b844', 16);
    disc(152, 270, 34, '#f4d476'); disc(152, 270, 17, '#c0253c');
    poly([[152, 205], [166, 240], [138, 240]], '#f4d476');
    line([[126, 306], [178, 306]], '#e8b844', 12);
    poly([[248, 405], [205, 408], [140, 495], [170, 530], [238, 465]], '#c22f34');
    poly([[134, 484], [178, 516], [160, 540], [126, 512]], '#d9ad55');
    disc(153, 500, 22, '#e3a878');
  }, 12);

  const dais = makePiece((c, { poly, disc, line, mirror }) => {
    poly([[110, 782], [490, 782], [525, 830], [75, 830]], '#b8ae9c');
    poly([[75, 830], [525, 830], [560, 900], [40, 900]], '#8d8578');
  }, 12);

  const stack = list => { const a = sheet(); const o = a.getContext('2d'); list.forEach(p => o.drawImage(p, 0, 0)); return a; };
  const crop = img => { const a = sheet(FACE_W, FACE_H); a.getContext('2d').drawImage(img, 40, 105, FACE_W, FACE_H, 0, 0, FACE_W, FACE_H); return a; };
  const art = stack([sky, farHills, nearHills, throne, cape, body, head, crown, orbArm, rodArm, dais]);
  const hills = crop(stack([sky, farHills, nearHills])); // the footing card shows the place without him

  function emperorFigure(t) {
    const rise = ease(t / 0.7), size = 1.0;
    g.save(); if (rise < 1) { g.beginPath(); g.rect(-40, -40, 680, 860); g.clip(); }
    g.translate(300, Math.round(190 - 170 * size + 640 * (1 - rise) + Math.sin(t * 2.2) * 4)); g.scale(size, size); g.translate(-300, 0);
    const wind = Math.sin(t * 4);
    put(g, throne); put(g, cape, { sx: 1.04 + wind * 0.035, a: wind * 0.012, py: 390 }); put(g, body); put(g, head);
    put(g, crown, { y: -Math.sin(Math.PI * clamp((t - 0.45) / 0.45)) * 30 });
    put(g, orbArm, { px: 372, py: 420 });
    const raise = ease((t - 0.3) / 0.45), drop = clamp((t - 0.75) / 0.12), settle = ease((t - 1.3) / 0.7);
    put(g, rodArm, { px: 232, py: 415, y: -75 * raise * (1 - drop) + 18 * drop * (1 - settle), a: -0.2 * raise * (1 - drop) + 0.1 * drop * (1 - settle) });
    g.restore();
  }

  return {
    bannerAt: 1.1, settleAt: 2.6,
    events: [
      { at: 0, run(fx) { fx.sound('unfold'); fx.spray(300, 500, 80, 420, 140, ['#ffe39a'], 6); } },
      { at: 0.75, run(fx) { fx.sound('slam'); fx.spray(152, 755, 90, 520, 380, ['#f4d476', '#c22f34', '#f3e6c6', '#8f98b3'], 15); } },
    ],
    paintFace(ctx) { ctx.drawImage(art, 40, 105, FACE_W, FACE_H, 0, 0, FACE_W, FACE_H); },
    draw(ctx, u, fx) {
      g = ctx;
      const k = u - 0.75;
      fx.shake(16 * Math.max(0, 1 - u / 0.7) + (k > 0 && k < 0.5 ? 22 * (1 - k / 0.5) : 0));
      if (u > 0) dusk(g, '#3d3478', '#0d0a1c'); else dusk(g, '#2b2455', '#0d0a1c');
      g.save(); g.translate(300, 420); g.rotate(u * 0.25); g.fillStyle = `rgba(255,224,150,${0.09 * ease(u)})`;
      for (let i = 0; i < 14; i++) { g.rotate(6.283 / 14); g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -720); g.lineTo(40, -720); g.fill(); }
      g.restore();
      const d = ease(u / 0.6);
      fx.footing(300, 450 + 330 * d, 320 - 90 * d, 510 - 280 * d, hills);
      emperorFigure(u);
      if (k > 0) for (const late of [0, 0.15]) { const r = (k - late) / 0.8; if (r > 0 && r < 1) { g.strokeStyle = `rgba(255,230,150,${1 - r})`; g.lineWidth = 30 * (1 - r) + 3; g.beginPath(); g.ellipse(152, 755, 60 + 460 * ease(r), 20 + 150 * ease(r), 0, 0, 7); g.stroke(); } }
      fx.particles(700);
      fx.flash(u, 0.3);
    },
  };
}
