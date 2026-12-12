// Extra story effects painted over each summon. Those that answer a sound ask the score when it was heard,
// so picture and sound cannot drift apart. Coordinates are on the 600×900 card.
import { C, glow, fill, stroke, dot, twinkle, motes } from './scene';
import { since } from './audio/score';
import { clamp, smooth, ease, lerp, rnd } from './paper';

const TAU = 6.2832;
const ring = (g, x, y, rx, ry, colour, width) => {
  if (rx <= 0 || ry <= 0) return;
  g.strokeStyle = colour; g.lineWidth = width; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.stroke();
};
// rings that spread out from a sound, for `life` seconds
function soundRings(g, age, x, y, { life = 1, reach = 180, rgb = '255,240,200', width = 10, n = 3, squash = 1, from = 14 } = {}) {
  for (let i = 0; i < n; i++) {
    const k = (age - i * .14) / life;
    if (k > 0 && k < 1) ring(g, x, y, from + reach * ease(k), (from + reach * ease(k)) * squash, `rgba(${rgb},${.85 * (1 - k)})`, width * (1 - k) + 1);
  }
}
// half-rings that travel one way, for calls and trumpets
function call(g, age, x, y, dir, { life = 1.4, reach = 130, rgb = '220,235,255' } = {}) {
  for (let i = 0; i < 3; i++) {
    const k = (age - i * .2) / life;
    if (k <= 0 || k >= 1) continue;
    g.strokeStyle = `rgba(${rgb},${.9 * (1 - k)})`; g.lineWidth = 6 * (1 - k) + 1.5;
    g.beginPath(); g.arc(x, y, 18 + reach * k, dir - .6, dir + .6); g.stroke();
  }
}
// little puffs that swell and drift up: dust, breath, smoke
function puffs(g, age, x, y, { life = 1, colour = '230,220,200', n = 5, size = 16, dx = 0, dy = -30, spread = 40, alpha = .55 } = {}) {
  const k = age / life;
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < n; i++) dot(g, x + (rnd(i + 2) - .5) * spread + dx * k * (.5 + rnd(i)), y + (rnd(i + 9) - .5) * spread * .4 + dy * k * (.5 + rnd(i + 4)), size * (.4 + k) * (.6 + rnd(i + 6)), `rgba(${colour},${alpha * (1 - k)})`);
}
function butterfly(g, x, y, size, colour, u, seed) {
  const open = Math.abs(Math.sin(u * 11 + seed)) * .75 + .25;
  g.save(); g.translate(x, y); g.rotate(Math.sin(u * 2 + seed) * .4);
  for (const d of [-1, 1]) { dot(g, d * size * open * .8, -size * .3, size * open, colour, size * .85); dot(g, d * size * open * .6, size * .55, size * open * .7, colour, size * .55); }
  stroke(g, [[0, -size * .8], [0, size * .9]], C.dark, size * .25);
  g.restore();
}
function bird(g, x, y, size, colour, u, seed) {
  const lift = Math.sin(u * 9 + seed) * size * .7;
  fill(g, [[x, y], [x - size * 1.6, y - lift], [x - size * .5, y + size * .35]], colour);
  fill(g, [[x, y], [x + size * 1.6, y - lift], [x + size * .5, y + size * .35]], colour);
  dot(g, x, y + size * .15, size * .55, colour, size * .3);
}
function shade(g, rgb, strength) {
  if (strength <= .01) return;
  const q = g.createRadialGradient(300, 450, 190, 300, 450, 560);
  q.addColorStop(0, `rgba(${rgb},0)`); q.addColorStop(1, `rgba(${rgb},${strength})`);
  g.fillStyle = q; g.fillRect(-40, -40, 680, 980);
}
function firework(g, age, x, y, colour) {
  if (age < 0 || age > 2.2) return;
  if (age < .55) { const k = age / .55; stroke(g, [[x, lerp(820, y, ease(k)) + 36], [x, lerp(820, y, ease(k))]], C.pale, 4); return; }
  const k = (age - .55) / 1.65;
  glow(g, x, y, 150, colour, .6 * (1 - k * 2));
  for (let i = 0; i < 26; i++) {
    const a = i * TAU / 26, d = (60 + 60 * rnd(i)) * ease(k * 1.4), drop = 90 * k * k;
    g.globalAlpha = clamp(1.6 - k * 1.6);
    stroke(g, [[x + Math.cos(a) * d * .7, y + Math.sin(a) * d * .7 + drop], [x + Math.cos(a) * d, y + Math.sin(a) * d + drop]], i % 3 ? colour : C.white, 4);
    g.globalAlpha = 1;
  }
}

export const EFFECTS = {
  // The Fool: a butterfly leads him on, the dog warns him, pebbles drop off the edge
  0(g, u, s) {
    butterfly(g, 455 + Math.sin(u * .8) * 70, 300 + Math.sin(u * 1.7) * 55, 13, '#e8607a', u, 1);
    butterfly(g, 90 + Math.sin(u * 1.1) * 40, 520 + Math.cos(u * .9) * 60, 9, C.white, u, 4);
    call(g, since(s, 'bark', u), 186, 610, -.5, { life: .9, reach: 70, rgb: '122,40,40' });
    for (let i = 0; i < 4; i++) { const k = ((u - 2 - i * .9) % 4.1) / 1.2; if (u > 2 + i * .9 && k < 1) dot(g, 410 + rnd(i) * 20 + k * 30, 722 + k * k * 190, 6 + rnd(i + 3) * 5, '#7a4228'); }
    for (let i = 0; i < 4; i++) { const k = ((u * .22 + i * .27) % 1), y = 140 + i * 95; g.globalAlpha = Math.sin(k * Math.PI) * .55; stroke(g, [[-90 + k * 760, y], [-10 + k * 760, y - 8], [40 + k * 760, y]], C.white, 4); g.globalAlpha = 1; }
  },
  // The Magician: power drawn from above, down the wand, into each of the four tools
  1(g, u) {
    const tools = [[135, 520], [233, 535], [375, 540], [462, 480]];
    glow(g, 300, 210, 110 + Math.sin(u * 3) * 16, '#fff3b0', smooth((u - 2.4) / .6) * .55);
    if (u > 2.4) {
      const turn = (u - 2.4) * 1.5, which = Math.floor(turn) % 4, k = turn % 1, [tx, ty] = tools[which];
      const at = q => [lerp(430, tx, q), lerp(190, ty - 30, q) - Math.sin(q * Math.PI) * 90];
      for (let i = 0; i < 9; i++) { const q = k - i * .035; if (q > 0) twinkle(g, ...at(q), 13 - i, i % 2 ? C.white : C.pale, u * 6); }
      soundRings(g, k * .66, tx, ty, { life: .5, reach: 46, n: 1, width: 7 });
      for (let i = 0; i < 6; i++) { const a = u * 2 + i * TAU / 6; twinkle(g, 430 + Math.cos(a) * 34, 195 + Math.sin(a) * 34, 7, C.white, a); }
    }
  },
  // The High Priestess: moonlight breathes, and every drip leaves a ring on the water
  2(g, u, s) {
    const calm = smooth((u - 2.2) / 1.2);
    glow(g, 300, 300, 150 + Math.sin(u * .9) * 26, '#cfe2ff', calm * .35);
    glow(g, 220, 768, 90 + Math.sin(u * 1.4) * 14, '#ffe9a0', calm * .45);
    const age = since(s, 'drip', u), n = Math.floor(u * 1.3);
    soundRings(g, age, 90 + rnd(n) * 420, 806 + rnd(n + 7) * 20, { life: 1.8, reach: 80, rgb: '190,225,255', width: 4, squash: .26, n: 2 });
    for (let i = 0; i < 5; i++) { const y = 650 + i * 40, a = calm * (.25 + .2 * Math.sin(u * 2 + i)); g.globalAlpha = clamp(a); stroke(g, [[150 + Math.sin(u + i) * 30, y], [250 + Math.sin(u + i) * 30, y]], '#dff0ff', 3); stroke(g, [[370 - Math.sin(u + i * 2) * 30, y + 18], [450 - Math.sin(u + i * 2) * 30, y + 18]], '#dff0ff', 3); g.globalAlpha = 1; }
  },
  // The Empress: the garden is busy
  3(g, u) {
    const grown = smooth((u - 1.6) / 1);
    g.globalAlpha = grown;
    butterfly(g, 130 + Math.sin(u * .7) * 60, 430 + Math.sin(u * 1.5) * 50, 14, '#f29ab0', u, 0);
    butterfly(g, 470 + Math.sin(u * .9 + 2) * 55, 340 + Math.cos(u * 1.2) * 45, 11, C.white, u, 2);
    butterfly(g, 400 + Math.cos(u * .6) * 120, 660 + Math.sin(u * 1.9) * 35, 10, '#8fd4f0', u, 5);
    for (let i = 0; i < 2; i++) { const x = 200 + i * 220 + Math.sin(u * 1.3 + i * 3) * 90, y = 725 + Math.sin(u * 2.6 + i) * 26; dot(g, x, y - 7, 9, 'rgba(255,255,255,.75)', 6); dot(g, x, y, 11, C.gold, 8); stroke(g, [[x - 2, y - 8], [x - 2, y + 8]], C.dark, 3); stroke(g, [[x + 5, y - 7], [x + 5, y + 7]], C.dark, 3); }
    g.globalAlpha = 1;
    motes(g, u, { n: 12, colours: ['#f29ab0', C.white], speed: 34, sway: 40, size: 7, shape: 'petal', alpha: grown });
  },
  // The Emperor: sparks of war drift up, and each drum stroke raises dust
  4(g, u, s) {
    motes(g, u, { n: 34, colours: ['#ffb347', '#ffe39a', '#e8542a'], speed: -52, sway: 22, size: 3.4, alpha: smooth((u - .7) / .6) });
    const age = since(s, 'slam', u);
    for (const x of [140, 460]) puffs(g, age, x, 806, { life: 1.3, size: 26, spread: 120, dy: -56, colour: '224,196,160' });
    soundRings(g, since(s, 'trumpet', u), 300, 420, { life: 1.5, reach: 330, rgb: '255,214,120', width: 9 });
  },
  // The Hierophant: coloured window light, incense, and every bell you can see
  5(g, u, s) {
    const lit = smooth((u - 1.2) / 1);
    ['rgba(232,96,96,', 'rgba(255,214,110,', 'rgba(110,170,255,'].forEach((colour, i) => {
      const sway = Math.sin(u * .5 + i * 2) * 34, top = 190 + i * 110;
      fill(g, [[top - 18, 140], [top + 18, 140], [top + 90 + sway + (i - 1) * 90, 800], [top - 40 + sway + (i - 1) * 90, 800]], `${colour}${.13 * lit})`);
    });
    for (const [x, seed] of [[88, 0], [512, 3]]) for (let i = 0; i < 9; i++) { const k = (u * .18 + i / 9) % 1; dot(g, x + Math.sin(k * 7 + u + seed) * 22 * k, 535 - k * 320, 5 + 16 * k, `rgba(230,225,240,${.3 * (1 - k) * lit})`); }
    soundRings(g, since(s, 'toll', u), 300, 205, { life: 2.6, reach: 260, rgb: '255,230,160', width: 8 });
  },
  // The Lovers: two doves, and a heart you can hear
  6(g, u, s) {
    const here = smooth((u - 1.2) / .8);
    g.globalAlpha = here;
    for (const d of [-1, 1]) { const a = u * .9 * d; bird(g, 300 + Math.cos(a) * 175 * d, 410 + Math.sin(a * 2) * 40 + d * 14, 16, C.white, u, d); }
    g.globalAlpha = 1;
    const beat = since(s, 'heart', u);
    soundRings(g, beat, 300, 560, { life: .9, reach: 95, rgb: '255,120,140', width: 8, n: 2, from: 30 });
    glow(g, 300, 560, 90, '#ff9aa8', clamp(1 - beat / .6) * .8);
  },
  // The Chariot: wheels throwing dust and sparks, wind streaming past
  7(g, u) {
    const run = smooth((u - 2.2) / .5);
    if (run <= 0) return;
    for (let i = 0; i < 12; i++) { const k = (u * 1.4 + rnd(i)) % 1, side = i % 2 ? 1 : -1, x = 300 + side * (150 + 190 * k), y = 280 + rnd(i + 5) * 420 + k * 70; g.globalAlpha = run * Math.sin(k * Math.PI) * .6; stroke(g, [[x, y], [x + side * 70, y + 26]], C.white, 3); g.globalAlpha = 1; }
    for (const x of [175, 425]) {
      puffs(g, (u + (x > 300 ? .3 : 0)) % .6, x, 712, { life: .6, size: 17, colour: '206,178,132', dx: (x > 300 ? 90 : -90), dy: -30, alpha: .75 * run });
      for (let i = 0; i < 7; i++) { const k = (u * 2.6 + rnd(i + x)) % 1, side = x > 300 ? 1 : -1; dot(g, x + side * (20 + k * 80 * rnd(i + 2)), 700 - Math.sin(k * 3) * 50 * rnd(i + 8), 4 * (1 - k) * run, i % 2 ? C.pale : '#ff9a3c'); }
    }
  },
  // Strength: the roar shakes the air and flings leaves; then only petals
  8(g, u, s) {
    const roar = since(s, 'roar', u);
    soundRings(g, roar, 272, 694, { life: 1.3, reach: 420, rgb: '255,250,225', width: 22, n: 4 });
    if (roar < 1.5) for (let i = 0; i < 34; i++) { const a = rnd(i) * TAU, d = 90 + roar * (260 + 320 * rnd(i + 3)); g.save(); g.translate(272 + Math.cos(a) * d, 670 + Math.sin(a) * d * .8); g.rotate(roar * 14 + i); g.globalAlpha = clamp(1.5 - roar); dot(g, 0, 0, 11, i % 3 ? '#c2702f' : C.green, 5); g.restore(); }
    shade(g, '150,30,20', .5 * clamp(1 - roar / 1.2));
    soundRings(g, since(s, 'growl', u), 272, 694, { life: .9, reach: 90, rgb: '255,220,170', width: 7, n: 2 });
    const calm = smooth((u - 3) / 1.5);
    motes(g, u, { n: 14, colours: ['#f7c6cf', C.white], speed: 26, sway: 36, size: 7, shape: 'petal', alpha: calm });
  },
  // The Hermit: an aurora over the peak, and footprints behind him
  9(g, u) {
    const on = smooth((u - 2.2) / 2);
    ['120,240,190', '120,190,255', '190,150,255'].forEach((rgb, i) => {
      for (let x = -20; x < 620; x += 22) { const y = 130 + i * 52 + Math.sin(x * .012 + u * .5 + i * 2) * 38, h = 70 + Math.sin(x * .03 - u * .8 + i) * 34; g.fillStyle = `rgba(${rgb},${.085 * on})`; g.fillRect(x, y, 20, h); }
    });
    for (let i = 0; i < 7; i++) { const k = clamp(u * 1.6 - i * .55); if (k > 0) dot(g, 110 + i * 24 + (i % 2) * 8, 826 - i * 17 + (i % 2) * 6, 7, `rgba(190,205,240,${.5 * k})`, 4); }
    puffs(g, (u % 3.6) - .2, 262, 340, { life: 1.6, colour: '235,240,255', n: 3, size: 8, dx: -46, dy: -20, spread: 12, alpha: .4 * on });
    glow(g, 135, 385, 120 + Math.sin(u * 7) * 6 + Math.sin(u * 13) * 4, '#ffd98a', on * .28);
  },
  // Wheel of Fortune: sparks fly from the turning rim
  10(g, u, s) {
    if (u < .9) return;
    const turn = u < 3 ? 9 * (1 - Math.exp(-(u - .9) * 1.3)) : 9 * (1 - Math.exp(-2.73)) + (u - 3) * .35;
    for (let i = 0; i < 16; i++) {
      const a = turn + i * TAU / 16, k = (u * 1.3 + rnd(i)) % 1, r = 188 + k * 56 * (u < 3 ? 2 : .7);
      twinkle(g, 300 + Math.cos(a + k * .5) * r, 467 + Math.sin(a + k * .5) * r, 10 * (1 - k), i % 2 ? C.pale : C.white, a);
    }
    g.lineCap = 'round'; g.strokeStyle = `rgba(255,255,255,${.55})`; g.lineWidth = 7;
    g.beginPath(); g.arc(300, 467, 178, turn % TAU, (turn % TAU) + .7); g.stroke();
    soundRings(g, since(s, 'tick', u), 300, 280, { life: .35, reach: 26, rgb: '255,240,180', width: 5, n: 1, from: 6 });
  },
  // Justice: a shaft of light falls on the scales, and each swing rings
  11(g, u, s) {
    const clink = since(s, 'clink', u);
    for (const x of [334, 526]) soundRings(g, clink, x, 452, { life: .9, reach: 44, rgb: '255,240,180', width: 5, n: 2, from: 8 });
    const k = since(s, 'slam', u);
    if (u > 3.1) {
      const wide = 60 + 90 * ease((u - 3.1) / .5);
      fill(g, [[430 - 24, 0], [430 + 24, 0], [430 + wide, 600], [430 - wide, 600]], `rgba(255,245,200,${.14 + .05 * Math.sin(u * 2)})`);
      soundRings(g, k, 430, 450, { life: 1.4, reach: 260, rgb: '255,250,220', width: 14 });
    }
  },
  // The Hanged Man: everything slows; light rises instead of falling
  12(g, u) {
    const still = smooth((u - 2.6) / 1.4);
    motes(g, u, { n: 30, colours: ['#fff6c8', '#cfe6ff'], speed: -12, sway: 10, size: 4, alpha: still });
    for (let i = 0; i < 3; i++) { const k = (u * .16 + i / 3) % 1; ring(g, 300, 645, 40 + 250 * k, 40 + 250 * k, `rgba(255,240,190,${.3 * (1 - k) * still})`, 3); }
    g.globalAlpha = still * .5;
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + u * .06; dot(g, 300 + Math.cos(a) * 92, 645 + Math.sin(a) * 92, 3.5, C.pale); }
    g.globalAlpha = 1;
  },
  // Death walks in death.js itself; here, only the fog that follows him
  13(g, u) {
    for (let i = 0; i < 6; i++) { const x = ((i * 170 + u * (12 + i * 3)) % 900) - 150; dot(g, x, 790 + (i % 3) * 22, 130, `rgba(200,190,215,${.09 * smooth(u / 2)})`, 24); }
    shade(g, '20,10,30', .42 * smooth(u / 1.5));
  },
  // Temperance: a rainbow, because Iris is her flower and her messenger
  14(g, u) {
    const k = ease((u - 2.4) / 2);
    if (k <= 0) return;
    g.save(); g.globalCompositeOperation = 'source-over'; g.lineCap = 'round';
    ['232,90,90', '245,150,60', '250,214,80', '110,190,110', '90,160,230', '150,110,210'].forEach((rgb, i) => {
      g.strokeStyle = `rgba(${rgb},${.34 + .06 * Math.sin(u * 2)})`; g.lineWidth = 9; g.beginPath(); g.arc(300, 420, 280 - i * 9, Math.PI, Math.PI + Math.PI * k); g.stroke();
    });
    g.restore();
    for (let i = 0; i < 9; i++) { const q = (u * 1.1 + i / 9) % 1; dot(g, 462 + (rnd(i) - .5) * 70 * q, 470 - Math.sin(q * Math.PI) * 40, 4 * (1 - q) * k, '#dff4ff'); }
  },
  // The Devil: the room beats like a frightened heart
  15(g, u, s) {
    const beat = since(s, 'heart', u);
    shade(g, '190,10,30', .12 + .46 * clamp(1 - beat / .55));
    for (const x of [262, 338]) glow(g, x, 240, 34 + 14 * clamp(1 - beat / .5), '#ffd23c', smooth((u - 1.5) / .5) * .8);
    for (let i = 0; i < 12; i++) { const k = (u * .12 + i / 12) % 1; dot(g, (i % 2 ? 40 : 560) + Math.sin(k * 6 + i) * 40, 830 - k * 640, 16 + 34 * k, `rgba(30,12,22,${.34 * (1 - k)})`); }
    soundRings(g, since(s, 'chain', u), 300, 640, { life: .7, reach: 130, rgb: '220,225,240', width: 4, n: 2 });
  },
  // The Tower: the sky flashes when the thunder sounds
  16(g, u, s) {
    const age = since(s, 'thunder', u);
    if (age < .5) {
      g.fillStyle = `rgba(210,225,255,${.45 * (1 - age / .5)})`; g.fillRect(-40, -40, 680, 980);
      const x = 80 + rnd(Math.floor(u / 8.4)) * 120;
      stroke(g, [[x, 0], [x + 34, 90], [x + 4, 110], [x + 46, 210], [x + 26, 224], [x + 52, 330]], '#ffffff', 7 * (1 - age / .5));
    }
    const smoke = smooth((u - 5) / 1.5);
    for (let i = 0; i < 12; i++) { const k = (u * .14 + i / 12) % 1; dot(g, 300 + Math.sin(k * 5 + i) * 30 + k * 120, 300 - k * 250, 18 + 40 * k, `rgba(40,34,56,${.4 * (1 - k) * smoke})`); }
  },
  // The Star: shooting stars and fireflies, a wish being allowed again
  17(g, u) {
    const after = u - 5.5;
    if (after <= 0) return;
    const n = Math.floor(after / 3.2), k = (after % 3.2) / .8;
    if (k < 1) { const x = 60 + rnd(n + 4) * 330, y = 130 + rnd(n + 11) * 150, at = q => [x + q * 230, y + q * 90]; g.globalAlpha = Math.sin(k * Math.PI); stroke(g, [at(Math.max(0, k - .3)), at(k)], '#fff6c8', 4); twinkle(g, ...at(k), 12, C.white); g.globalAlpha = 1; }
    for (let i = 0; i < 12; i++) { const x = 30 + rnd(i + 60) * 540 + Math.sin(u * (.5 + rnd(i)) + i) * 36, y = 600 + rnd(i + 70) * 210 + Math.cos(u * (.7 + rnd(i + 2)) + i) * 28, on = clamp(Math.sin(u * 2 + i * 2.3)); glow(g, x, y, 17, '#f6ffb0', on * .8 * smooth(after)); dot(g, x, y, 2.6, `rgba(250,255,200,${on * smooth(after)})`); }
  },
  // The Moon: the howls you hear, mist on the path, something stirring in the pool
  18(g, u, s) {
    const howl = since(s, 'howl', u);
    call(g, howl, 148, 645, -1.9, { life: 2, reach: 170 });
    call(g, howl - .35, 452, 645, -1.25, { life: 2, reach: 170 });
    for (let i = 0; i < 5; i++) { const x = ((i * 190 + u * (9 + i * 2)) % 900) - 150; dot(g, x, 620 + (i % 3) * 56, 120, `rgba(180,200,240,${.08 * smooth(u / 2)})`, 20); }
    const bub = since(s, 'bubble', u);
    for (let i = 0; i < 6; i++) { const k = (bub - i * .09) / .8; if (k > 0 && k < 1) ring(g, 262 + rnd(i) * 76, 826 - k * 44, 3 + 6 * k, 3 + 6 * k, `rgba(210,235,255,${1 - k})`, 2); }
    shade(g, '20,20,70', .3 + .12 * Math.sin(u * .8));
  },
  // The Sun: confetti, and light so strong it flares
  19(g, u) {
    const joy = smooth((u - 2.2) / .6);
    motes(g, u, { n: 26, colours: ['#e8454f', C.gold, C.white, '#3a9bd8'], speed: 66, sway: 30, size: 6, shape: 'petal', alpha: joy });
    const a = .5 + .5 * Math.sin(u * .7);
    for (const [q, r, rgb] of [[.3, 26, '255,255,255'], [.55, 46, '255,220,140'], [.82, 18, '190,230,255']]) dot(g, lerp(300, 540, q * a + .15), lerp(200, 700, q), r, `rgba(${rgb},${.2 * joy})`);
  },
  // Judgement: the trumpet can be seen, and the answer rises
  20(g, u, s) {
    call(g, since(s, 'trumpet', u), 232, 392, 2.1, { life: 1.8, reach: 340, rgb: '255,232,150' });
    soundRings(g, since(s, 'trumpet', u) - .9, 232, 392, { life: 1.6, reach: 240, rgb: '255,240,190', width: 8 });
    const up = smooth((u - 2.8) / 1.2);
    for (const x of [122, 300, 476]) fill(g, [[x - 36, 800], [x + 36, 800], [x + 62, 440], [x - 62, 440]], `rgba(255,240,180,${up * (.1 + .05 * Math.sin(u * 2 + x))})`);
    motes(g, u, { n: 26, colours: [C.white, C.pale], speed: -46, sway: 16, size: 4, top: 420, bottom: 800, alpha: up });
  },
  // The World: fireworks for a journey finished
  21(g, u, s) {
    const at = [[120, 210, '#ffb0c0'], [480, 190, '#ffe070'], [300, 160, '#a8e0ff'], [110, 260, '#c8ffa8'], [490, 270, '#ffb060']];
    const shots = [...s.cues.filter(c => c[1] === 'firework').map(c => u - c[0])];
    for (const [first, gap, name] of s.every) if (name === 'firework' && u >= first) shots.push((u - first) % gap);
    shots.forEach((age, i) => firework(g, age, ...at[i % at.length]));
  },
};
