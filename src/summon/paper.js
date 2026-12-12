// Shared paper drawing. Each piece is cut once, then only moved.
export const W = 600, H = 900, FACE_W = 520, FACE_H = 780;

export const clamp = v => Math.max(0, Math.min(1, v));
export const ease = v => 1 - Math.pow(1 - clamp(v), 3);
export const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
export const back = v => { v = clamp(v) - 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; };
export const lerp = (a, b, t) => a + (b - a) * t;
export const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function sheet(w = W, h = H) {
  const a = document.createElement('canvas'); a.width = w; a.height = h; return a;
}

let grain;
function paperGrain() {
  if (grain) return grain;
  grain = sheet(160, 160);
  const c = grain.getContext('2d');
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.13)' : 'rgba(60,30,10,.11)';
    c.fillRect(Math.random() * 160, Math.random() * 160, 1 + Math.random() * 2, 1);
  }
  return grain;
}

export function shapes(c) {
  const path = pts => { c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); };
  return {
    poly(pts, fill) { c.fillStyle = fill; path(pts); c.closePath(); c.fill(); },
    disc(x, y, r, fill, ry = r) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); },
    line(pts, colour, width) { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; path(pts); c.stroke(); },
    mirror: pts => pts.map(([x, y]) => [W - x, y]),
  };
}

// draw(ctx, shapes) paints a flat shape; the result gets paper grain and a soft shadow.
export function makePiece(draw, depth = 8, w = W, h = H) {
  const flat = sheet(w, h), c = flat.getContext('2d');
  draw(c, shapes(c));
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = c.createPattern(paperGrain(), 'repeat'); c.fillRect(0, 0, w, h);
  const out = sheet(w, h), o = out.getContext('2d');
  o.shadowColor = 'rgba(20,5,15,.5)'; o.shadowBlur = depth; o.shadowOffsetX = depth * 0.5; o.shadowOffsetY = depth * 0.7;
  o.drawImage(flat, 0, 0);
  return out;
}

export function put(g, img, { x = 0, y = 0, sx = 1, sy = 1, a = 0, px = 300, py = 600, alpha = 1 } = {}) {
  const still = a === 0 && sx === 1 && sy === 1;
  g.save(); g.globalAlpha *= alpha; g.translate(still ? Math.round(px + x) : px + x, still ? Math.round(py + y) : py + y); g.rotate(a); g.scale(sx, sy); g.drawImage(img, -px, -py); g.restore();
}

export function dusk(g, inner, outer) {
  const bg = g.createRadialGradient(300, 450, 40, 300, 450, 660);
  bg.addColorStop(0, inner); bg.addColorStop(1, outer);
  g.fillStyle = bg; g.fillRect(-40, -40, 680, 980);
}

const words = (g, text, y, size, colour) => { g.font = `bold ${size}px Georgia, serif`; g.textAlign = 'center'; g.fillStyle = colour; g.fillText(text, 300, y, 440); };

export function banner(g, age, name, keywords) {
  const y = -130 + 143 * back(age / 0.6);
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.fillStyle = '#f3e6c6';
  g.beginPath(); [[60, y], [540, y], [510, y + 55], [540, y + 110], [60, y + 110], [90, y + 55]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.fill(); g.restore();
  words(g, name, y + 58, 46, '#4a1424'); words(g, keywords.join('  •  '), y + 92, 21, '#6b3a1c');
}

// A card centred on x,y. flip 0 is the back, 1 is face up. A very short card is only a name plate.
export function drawCard(g, x, y, w, h, flip, face, label) {
  g.save(); g.translate(x, y); g.scale(Math.max(Math.abs(Math.cos(Math.PI * flip)), 0.02), 1 + Math.sin(Math.PI * flip) * 0.08);
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.shadowOffsetY = 14;
  g.fillStyle = flip > 0.5 ? '#f3e6c6' : '#4d1a2c'; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
  g.strokeStyle = '#d9ad55'; g.lineWidth = 8; g.strokeRect(-w / 2, -h / 2, w, h);
  g.textAlign = 'center'; g.font = 'bold 24px Georgia, serif';
  if (flip > 0.5 && h < 90) { g.fillStyle = '#3a2112'; g.fillText(label, 0, 8, w - 20); }
  else if (flip > 0.5) {
    const pw = w - 32, ph = h - 74;
    g.drawImage(face, 0, 0, FACE_W, Math.min(FACE_H, FACE_W * ph / pw), -pw / 2, -h / 2 + 16, pw, ph);
    g.strokeStyle = '#8a6420'; g.lineWidth = 3; g.strokeRect(-pw / 2, -h / 2 + 16, pw, ph);
    g.fillStyle = '#3a2112'; g.fillText(label, 0, h / 2 - 22, w - 20);
  } else {
    g.lineWidth = 3;
    // the same back as the deck on the table
    g.strokeRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40);
    g.beginPath(); g.moveTo(0, -h * .25); g.lineTo(w * .27, 0); g.lineTo(0, h * .25); g.lineTo(-w * .27, 0); g.closePath(); g.stroke();
    g.beginPath(); g.arc(0, 0, w * .14, 0, 6.283); g.stroke();
    g.fillStyle = '#d9ad55'; g.beginPath(); g.arc(0, 0, w * .04, 0, 6.283); g.fill();
  }
  g.restore();
}
