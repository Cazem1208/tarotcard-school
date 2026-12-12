// XVII The Star: stars light one by one over a pool as she pours water.
import { W, H, FACE_W, FACE_H, clamp, ease, smooth, back, lerp, rnd, sheet, makePiece, put, dusk } from '../paper';

export function create() {
  let g;
  const deepNight = makePiece((c, { poly, disc, line, mirror }) => {
    const s = c.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#0a1238'); s.addColorStop(0.65, '#24508a'); s.addColorStop(1, '#4f8fae');
    c.fillStyle = s; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 110; i++) disc(rnd(i + 5) * 600, rnd(i + 300) * 560, 0.8 + rnd(i + 9) * 1.2, '#dbe6ff');
  }, 0);
  const hills = makePiece((c, { poly, disc, line }) => poly([[0, 600], [90, 520], [170, 575], [265, 505], [370, 585], [470, 515], [600, 580], [600, 900], [0, 900]], '#23406b'), 14);
  const tree = makePiece((c, { poly, disc, line, mirror }) => { line([[505, 610], [510, 530], [500, 505]], '#2a2440', 12); for (const [x, y, r] of [[500, 478, 40], [538, 495, 30], [466, 500, 28], [512, 450, 26]]) disc(x, y, r, '#1f4a52'); disc(510, 430, 9, '#f3e6c6'); poly([[516, 428], [538, 434], [516, 436]], '#e8b844'); }, 10);
  const meadow = makePiece((c, { poly, disc, line }) => poly([[0, 660], [70, 640], [180, 668], [290, 700], [330, 770], [270, 830], [330, 900], [0, 900]], '#3f7d5a'), 14);
  const meadow2 = makePiece((c, { poly, disc, line }) => poly([[0, 760], [120, 740], [220, 800], [250, 900], [0, 900]], '#346a4c'), 12);
  const pool = makePiece((c, { poly, disc, line, mirror }) => { disc(430, 790, 215, '#2f7fa8', 96); disc(440, 796, 170, '#3c93b8', 70); }, 10);
  const hairBack = makePiece((c, { poly, disc, line }) => poly([[262, 470], [312, 462], [336, 500], [330, 570], [352, 640], [306, 610], [278, 660], [252, 600], [215, 622], [240, 560], [236, 505]], '#c8862f'), 10);
  const legs = makePiece((c, { poly, disc, line, mirror }) => { line([[262, 668], [322, 718], [352, 776]], '#e9b48a', 24); poly([[222, 648], [300, 650], [318, 700], [255, 742], [180, 736], [190, 700]], '#cfe0f5'); line([[210, 712], [160, 740]], '#e9b48a', 20); }, 10);
  const torso = makePiece((c, { poly, disc, line, mirror }) => { poly([[250, 535], [305, 532], [312, 600], [300, 668], [228, 672], [244, 600]], '#eef4ff'); poly([[272, 535], [305, 532], [312, 600], [300, 668], [272, 668], [284, 600]], '#cfe0f5'); line([[240, 640], [304, 634]], '#e8b844', 9); }, 10);
  const starHead = makePiece((c, { poly, disc, line, mirror }) => { line([[278, 540], [282, 512]], '#e9b48a', 18); disc(286, 495, 31, '#f0c09a', 35); poly([[254, 494], [262, 456], [300, 450], [320, 478], [296, 476], [272, 488], [264, 525]], '#e0a03e'); line([[283, 492], [288, 496], [295, 492]], '#3a2030', 3); line([[303, 492], [308, 495], [313, 491]], '#3a2030', 3); line([[289, 510], [296, 516], [305, 510]], '#b0505a', 3); disc(281, 505, 5, '#eb9a8c'); disc(266, 470, 6, '#fff6b0'); }, 8);
  const jug = (c, { poly, disc, line }) => { poly([[-20, -16], [14, -22], [30, -4], [26, 20], [2, 30], [-20, 18]], '#c8643c'); poly([[14, -22], [38, -26], [34, -8], [28, -6]], '#c8643c'); line([[-14, -16], [-30, -2], [-18, 14]], '#a84e2c', 6); disc(4, 4, 9, '#e8b844'); };
  const armFront = makePiece((c, { poly, disc, line, mirror }) => { line([[298, 558], [344, 590], [378, 612]], '#e9b48a', 19); line([[298, 556], [318, 570]], '#eef4ff', 26); c.save(); c.translate(398, 620); c.rotate(0.55); jug(c, { poly, disc, line }); c.restore(); }, 9);
  const armBack = makePiece((c, { poly, disc, line, mirror }) => { line([[254, 558], [214, 600], [184, 628]], '#e0a882', 18); line([[254, 556], [238, 572]], '#dfeaf8', 24); c.save(); c.translate(166, 642); c.scale(-1, 1); c.rotate(0.55); jug(c, { poly, disc, line }); c.restore(); }, 9);
  function star8(x, y, r, open, spin, outer = '#f7d265', inner = '#fff6c8') {
    g.save(); g.translate(x, y); g.rotate(spin); g.shadowColor = 'rgba(255,230,150,.9)'; g.shadowBlur = 26 * open;
    for (const [points, size, colour, turn] of [[8, 1, outer, 0], [8, 0.62, inner, Math.PI / 8]]) {
      g.save(); g.rotate(turn); g.fillStyle = colour; g.beginPath();
      for (let i = 0; i < points * 2; i++) { const a = i * Math.PI / points, d = r * size * open * (i % 2 ? 0.4 : 1); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); }
      g.closePath(); g.fill(); g.restore();
    }
    g.restore();
  }
  const SMALL = [[90, 272], [112, 188], [118, 385], [196, 170], [494, 200], [508, 322], [406, 168]];
  const STAR_AT = i => 0.6 + i * 0.32, BIG = STAR_AT(7) + 0.15, KNEEL = BIG + 0.7, POUR = KNEEL + 1.1;
  function water(points, k, width, u) { // a stream that pours along its path
    if (k <= 0) return;
    g.save(); g.lineCap = 'round'; const [a, b, d] = points; g.beginPath(); g.moveTo(a[0], a[1]); const n = 24;
    for (let i = 1; i <= n * clamp(k); i++) { const t = i / n; g.lineTo((1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * d[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * d[1]); }
    g.strokeStyle = '#8fd4f0'; g.lineWidth = width; g.stroke(); g.setLineDash([10, 16]); g.lineDashOffset = -u * 71; g.strokeStyle = '#eafaff'; g.lineWidth = width * 0.4; g.stroke(); g.restore();
  }
  function starScene(u) {
    g.drawImage(deepNight, 0, 0);
    const moving = u - BIG;
    SMALL.forEach(([x, y], i) => { const f = back((u - STAR_AT(i)) / 0.45); if (u > STAR_AT(i)) star8(x, y, 30, f * (1 + 0.07 * Math.sin(u * 3 + i)), 0.1 * Math.sin(u + i), '#dfe9ff', '#fff'); });
    if (moving > 0) star8(300, 292, 108, back(moving / 0.8), (1 - ease(moving / 1.2)) * -1.6 + Math.sin(u * 0.6) * 0.04);
    g.drawImage(hills, 0, 0); g.drawImage(tree, 0, 0); g.drawImage(meadow, 0, 0); g.drawImage(pool, 0, 0);
    // she settles gently into place; nothing here bursts
    const here = smooth((u - KNEEL) / 1.0), breathe = Math.round(Math.sin(u * 1.6) * 2 * here);
    if (here > 0) {
      g.save(); g.globalAlpha = here; g.translate(0, Math.round(40 * (1 - here)));
      g.drawImage(hairBack, 0, breathe); g.drawImage(legs, 0, 0); put(g, armBack, { px: 254, py: 558, y: breathe }); g.drawImage(torso, 0, breathe); g.drawImage(starHead, 0, Math.round(breathe * 1.4)); put(g, armFront, { px: 298, py: 558, y: breathe });
      g.restore();
    }
    const k = (u - POUR) / 0.8;
    water([[433, 621], [472, 655], [462, 770]], k, 13, u);
    water([[129, 643], [100, 682], [116, 768]], k, 13, u);
    if (k > 1) for (let i = 0; i < 5; i++) water([[116, 768], [70 + i * 30, 790], [28 + i * 52, 850 + (i % 2) * 24]], (u - POUR - 0.8 - i * 0.12) / 0.7, 6, u);
    if (k > 1) for (let i = 0; i < 3; i++) { const r = ((u - POUR - 0.8) * 0.6 + i / 3) % 1; g.strokeStyle = `rgba(230,250,255,${1 - r})`; g.lineWidth = 3; g.beginPath(); g.ellipse(462, 772, 12 + r * 90, 4 + r * 30, 0, 0, 7); g.stroke(); }
    g.drawImage(meadow2, 0, 0);
    // flowers open where the water reaches
    for (let i = 0; i < 11; i++) { const f = back((u - POUR - 1.3 - i * 0.14) / 0.5); if (u < POUR + 1.3 + i * 0.14) continue; const x = 20 + rnd(i + 20) * 230, y = 775 + rnd(i + 40) * 80; g.fillStyle = ['#f7c6cf', '#fff0e6', '#ffd451'][i % 3]; for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(x + Math.cos(p * 1.256) * 8 * f, y + Math.sin(p * 1.256) * 8 * f, Math.max(0, 6 * f), 0, 7); g.fill(); } g.fillStyle = '#c8643c'; g.beginPath(); g.arc(x, y, Math.max(0, 4 * f), 0, 7); g.fill(); }
  }

  const notes = [587, 659, 784, 880, 988, 1175, 1319];
  const events = SMALL.map((_, i) => ({ at: STAR_AT(i), run: fx => fx.sound('chime', [notes[i]]) }));
  events.push(
    { at: BIG, run: fx => fx.sound('chime', [523, 784, 1047, 1568]) },
    { at: POUR, run: fx => fx.sound('stream') },
  );

  return {
    bannerAt: POUR + 1.8, settleAt: POUR + 3.3, events,
    paintFace(ctx) {
      const a = sheet(); g = a.getContext('2d'); starScene(POUR + 2);
      ctx.drawImage(a, 40, 60, FACE_W, FACE_H, 0, 0, FACE_W, FACE_H);
    },
    draw(ctx, u, fx) {
      g = ctx;
      dusk(g, u > 0 ? '#24508a' : '#2b2455', '#0a1238');
      g.save(); g.globalAlpha = smooth(u / 0.9); starScene(u); g.restore();
      // the card sinks into the pool and leaves its name at the water's edge
      const d = smooth(u / 0.9);
      fx.footing(300, lerp(450, 862, d), lerp(320, 270, d), lerp(510, 56, d));
    },
  };
}
