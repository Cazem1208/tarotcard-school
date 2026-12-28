// The Cups, suit of water: love is poured, shared, spilled, dreamed about, and at last kept level in a rough sea.
import * as K from './kit';
const { C, story, piece, folk, sitter, reach, steed, throne, cup, stamp, ground, castle, tree, mountains, sea, ripples, drift, sparks, bird, butterfly, flower, prop, pop, on, go, many, hit, glow, rays, fill, stroke, dot, twinkle, motes, starPath, ringPath, wing, clamp, lerp, rnd, PALM, CLOUD, GREY } = K;

const DEW = ['#d9f3ff', '#a8dcf4', C.white];
const spray = (g, u, alpha, n = 20) => motes(g, u, { n, colours: DEW, speed: -24, sway: 16, size: 4, alpha });
const lily = (g, x, y, s, u) => { dot(g, x, y + 5 * s, 34 * s, '#3f8f6a', 10 * s); for (let i = -2; i <= 2; i++) { g.save(); g.translate(x, y); g.rotate(i * .5); dot(g, 0, -13 * s, 6 * s, i % 2 ? '#fbd0dc' : '#f29ab0', 15 * s); g.restore(); } dot(g, x, y - 2, 5 * s, C.gold); };
// a stream that falls from one point to another, always moving
function pour(g, u, [x1, y1], [cx, cy], [x2, y2], k = 1, width = 11, colour = '#7fcdf0') {
  if (k <= 0) return;
  const p = many(Math.max(2, Math.ceil(20 * clamp(k)) + 1), i => { const t = i / 20; return [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2]; });
  stroke(g, p, colour, width); g.save(); g.setLineDash([9, 17]); g.lineDashOffset = -u * 80; stroke(g, p, '#effbff', width * .4); g.restore();
}
const heart = (g, x, y, s, colour) => { if (s <= 0) return; g.fillStyle = colour; g.beginPath(); g.moveTo(x, y + 26 * s); g.bezierCurveTo(x - 46 * s, y - 6 * s, x - 24 * s, y - 38 * s, x, y - 14 * s); g.bezierCurveTo(x + 24 * s, y - 38 * s, x + 46 * s, y - 6 * s, x, y + 26 * s); g.fill(); };
const DOVE = (() => { let made; return () => (made ??= prop(190, 150, s => { s.poly([[92, 52], [30, 10], [8, 30], [34, 60], [70, 78]], '#dfe9ff'); s.poly([[98, 52], [160, 10], [182, 30], [156, 60], [120, 78]], '#dfe9ff'); s.disc(95, 78, 22, C.white, 38); s.disc(95, 118, 14, C.white, 15); s.poly([[86, 124], [95, 144], [104, 124]], C.gold); s.poly([[80, 48], [110, 48], [118, 18], [95, 30], [72, 18]], C.white); s.disc(90, 116, 2.4, C.dark); s.disc(101, 116, 2.4, C.dark); })); })();

export const CUPS = [
  // Ace: a cup too full to hold, and a dove that fills it anyway
  story({
    sky: ['#6fb7dc', '#c7e4ee', '#fbe4d4'], bannerAt: 3, settleAt: 4.2, bursts: [[2.2, 290, 400, [C.white, '#a8dcf4', C.pale]]], flashes: [2.2],
    build() {
      const sprayAt = [[-52, -150, 300], [52, 150, 300], [-34, -92, 320], [34, 92, 320], [0, -10, 330]];
      return (g, u) => {
        const y = 0, full = on(u, 2.1, .4), cx = 290, cy = lerp(1000, 470, go(u, .3, 1)) + Math.sin(u * 1.4) * 4;
        rays(g, cx, 380, u * .1, `rgba(255,255,255,${.16 + .16 * full})`); glow(g, cx, cy - 60, 250, '#fff6d0', full * .8);
        sea(g, u, 716, { rows: 4, colours: ['#5fb7cf', '#4aa3c2', '#3a8db0', '#2f789c'], gap: 44, high: 5 });
        [[80, 770, 1], [210, 822, .8], [430, 780, 1.1], [540, 830, .9], [330, 860, .8]].forEach(([x, ly, s], i) => lily(g, x, ly + Math.sin(u * 1.5 + i) * 3, s * pop(u, .6 + i * .15, .6), u));
        stamp(g, PALM(), cx + 92, cy + 86, { s: 1.15 });
        const over = clamp((u - 2.3) / .6); sprayAt.forEach(([a, b, c], i) => { pour(g, u + i, [cx + a, cy - 90], [cx + b * 1.1, cy - 170], [cx + b * 1.5, cy + c - 20], over, 11); if (over >= 1) ripples(g, u + i * .3, cx + b * 1.5, cy + c - 18, { n: 2, reach: 46, rate: .9 }); });
        cup(g, cx, cy, { s: 1.62 + hit(u, 2.2, .4) * .12 }); stroke(g, [[cx - 24, cy - 48], [cx - 24, cy - 16], [cx - 24, cy - 48], [cx, cy - 24], [cx + 24, cy - 48], [cx + 24, cy - 16]], '#a86f1e', 7);
        // the dove comes down with a small white disc, lets go, and hangs there
        const down = go(u, .9, 1.3), dy = lerp(-120, 236, down) + Math.sin(u * 2.2) * 6; glow(g, cx, dy, 120, C.white, .7); stamp(g, DOVE(), cx, dy, { s: 1.25, sx: 1 + Math.sin(u * 8) * .1 }); if (u < 2.2) dot(g, cx, dy + 92, 17, C.white);
        const drip = u - 2.2; if (drip > 0) many(10, i => { const k = (drip * .5 + rnd(i)) % 1; dot(g, cx - 130 + rnd(i + 5) * 260, 330 + k * 380, 5, '#a8dcf4', 9); }); spray(g, u, full);
      };
    },
  }),
  // Two: two cups, one sound
  story({
    sky: ['#74b8d8', '#f0d4d0', '#fbe6b8'], bannerAt: 2.8, settleAt: 4, bursts: [[2, 300, 452, [C.red, '#f29ab0', C.white, C.pale]]], flashes: [2],
    build() {
      const land = piece(s => { mountains(s, 650, [[120, 610], [260, 640], [440, 600], [540, 636]], '#8fb58a'); ground(s, [[0, 690], [600, 680]], C.green); s.poly([[256, 664], [256, 636], [276, 620], [296, 636], [296, 664]], '#f3e6c6'); s.poly([[250, 638], [276, 612], [302, 638]], C.red); ground(s, [[0, 770], [600, 764]], '#d8c08a'); }, 11);
      const she = folk({ h: 390, robe: C.white, trim: '#6fa8dc', cape: '#5f9ad0', hair: '#c8862f', long: true, hat: 'wreath', hatColour: '#a8d08a', look: 1 }), he = folk({ h: 400, robe: '#f2c53c', trim: '#c2402a', legs: '#f7e0a0', hair: C.dark, hat: 'wreath', hatColour: C.red, look: -1, dots: C.dark });
      const lion = prop(420, 200, s => { wing(s, 180, 118, -1, .92, C.red, '#f29a6a'); wing(s, 240, 118, 1, .92, C.red, '#f29a6a'); for (let i = 0; i < 14; i++) s.disc(210 + Math.cos(i * .449) * 40, 118 + Math.sin(i * .449) * 40, 18, i % 2 ? '#c2702f' : '#a8542a'); s.disc(210, 118, 40, '#e8a84a'); for (const d of [-1, 1]) { s.disc(210 + d * 15, 110, 5, C.dark); s.disc(210 + d * 9, 132, 10, '#fbdc9a'); } s.poly([[202, 120], [218, 120], [210, 130]], C.dark); });
      return (g, u) => {
        drift(g, u, [[50, 220, .7, 6], [430, 250, .6, 5]]); g.drawImage(land, 0, 0);
        const come = go(u, .2, 1.1), touch = go(u, 1.6, .4), gap = lerp(20, 0, touch) * -1, sway = Math.sin(u * 1.5) * .012, lx = lerp(-160, 160, come), rx = lerp(760, 440, come);
        const glad = on(u, 2, .6); glow(g, 300, 430, 220 + Math.sin(u * 2.4) * 16, '#ffd0d8', glad * .8);
        // two snakes climb a staff between them, and a lion opens its wings
        const rise = clamp((u - 2.1) / 1); if (rise > 0) { const top = lerp(430, 270, rise); stroke(g, [[300, 440], [300, top]], C.gold, 7); for (const d of [-1, 1]) stroke(g, many(24, i => { const q = i / 23; return [300 + d * Math.sin(q * 9.4 + u) * 22 * (1 - q * .3), lerp(440, top + 14, q)]; }), d > 0 ? '#3f7d5a' : '#7a4f9a', 7); }
        stamp(g, lion, 300, 226 + Math.sin(u * 1.8) * 6, { s: pop(u, 2.4, .6), sx: 1 + Math.sin(u * 2.4) * .05 });
        she(g, lx, 822, { a: sway }); he(g, rx, 822, { a: -sway });
        const cy = 470 - touch * 18 + Math.sin(u * 1.5) * 3, bump = hit(u, 2, .35) * 9; cup(g, 258 + gap - bump, cy, { a: .08 + touch * .1, s: .76 }); cup(g, 342 - gap + bump, cy, { a: -.08 - touch * .1, s: .76 });
        reach(g, C.white, lx + 42, 576, 240 + gap - bump, cy + 24); reach(g, '#f2c53c', rx - 42, 570, 360 - gap + bump, cy + 24);
        if (u > 2) many(7, i => { const k = ((u - 2) * .28 + i / 7) % 1; g.save(); g.globalAlpha *= Math.sin(k * 3.14); heart(g, 300 + Math.sin(k * 6 + i * 2) * 90, 440 - k * 280, .3 + rnd(i) * .28, i % 2 ? '#e8606a' : '#f7a8b4'); g.restore(); });
        motes(g, u, { n: 14, colours: ['#f7c6cf', C.white], speed: 26, sway: 34, size: 6, shape: 'petal', alpha: glad });
      };
    },
  }),
  // Three: three friends, one toast, and a harvest nobody had to earn alone
  story({
    sky: ['#5fb4d8', '#cdeaf0', '#fbe8b4'], bannerAt: 2.8, settleAt: 4, bursts: [[2.2, 350, 236, [C.pale, '#f29ab0', C.white, '#8f5fb0', '#e8842a']]],
    build() {
      const land = piece(s => { ground(s, [[0, 690], [300, 676], [600, 696]], '#8fb45c'); ground(s, [[0, 780], [600, 772]], '#d8bd74'); for (const [x, y] of [[40, 700], [560, 706]]) tree(s, x, y, 1); }, 10);
      const fruit = piece(s => { for (const [x, y, r, k] of [[60, 820, 34, '#e8842a'], [112, 834, 22, C.red], [30, 838, 20, '#7a9a3a'], [530, 818, 38, '#e8842a'], [476, 836, 21, C.red], [574, 836, 24, '#c9a23a']]) { s.disc(x, y, r, k, r * .82); s.line([[x, y - r * .8], [x + 5, y - r * 1.1]], C.forest, 6); } for (const x of [60, 530]) for (const d of [-16, 0, 16]) s.line([[x + d * .5, 794], [x + d, 846]], '#c2602a', 3); for (const [x, y] of [[150, 836], [440, 838]]) for (let i = 0; i < 7; i++) s.disc(x + (i % 3) * 13 - 13, y - ((i / 3) | 0) * 12, 8, '#7a4f9a'); }, 9);
      const girls = [folk({ h: 350, robe: C.white, trim: '#d8a0b8', hair: C.dark, long: true, hat: 'wreath', hatColour: C.gold, look: 1 }), folk({ h: 380, robe: '#c23a4a', trim: C.pale, hair: '#c8862f', long: true, hat: 'wreath', hatColour: C.white }), folk({ h: 350, robe: '#e8a04a', trim: C.white, hair: '#8a3a1c', long: true, hat: 'wreath', hatColour: '#a8d08a', look: -1 })];
      return (g, u) => {
        rays(g, 300, 260, u * .12, 'rgba(255,255,255,.2)'); drift(g, u, [[90, 210, .6, 7], [440, 190, .7, 9]]); g.drawImage(land, 0, 0);
        const cheer = go(u, 1.7, .5), beat = Math.sin(u * 3), hop = i => Math.abs(Math.sin(u * 3 + i * 1.05)) * 14 * cheer;
        [[1, 300, 786, '#c23a4a'], [0, 158, 820, C.white], [2, 442, 820, '#e8a04a']].forEach(([i, x, y, robe], n) => {
          const t = go(u, .3 + n * .22, .8), px = x + (n === 1 ? -1 : n === 2 ? 1 : 0) * (1 - t) * 330, py = y - hop(i) + (n ? 0 : (1 - t) * 420), d = i === 0 ? 1 : i === 2 ? -1 : 0;
          girls[i](g, px, py, { a: beat * .03 * (d || .6) }); const hx = lerp(px + d * 50, [268, 352, 432][i], cheer), hy = lerp(py - 220, (i === 1 ? 292 : 316) - hop(i) * .7, cheer);
          cup(g, hx, hy - 40, { s: .78, a: -d * .1 + beat * .04 }); reach(g, robe, px + (d || 1.5) * 30, py - (i === 1 ? 240 : 226), hx, hy, .9);
        });
        g.drawImage(fruit, 0, 0); if (u > 2.2) { const k = (u - 2.2) % 2.09; sparks(g, k, 350, 240, { n: 14, reach: 110, colours: [C.pale, C.white, '#a8dcf4'] }); many(8, i => { const q = k / .9; if (q < 1) dot(g, 350 + (i - 3.5) * 32 * q, 240 - Math.sin(q * 3.14) * 66 + q * 60, 6 * (1 - q), '#a8dcf4', 9 * (1 - q)); }); }
        motes(g, u, { n: 24, colours: ['#f29ab0', C.white, C.gold], speed: 52, sway: 36, size: 6, shape: 'petal', alpha: on(u, 2.2) });
      };
    },
  }),
  // Four: something is being offered. He has not looked up
  story({
    sky: ['#5fa4cc', '#b4dbe4', '#dcebc0'], bannerAt: 2.9, settleAt: 4.3,
    build() {
      const hill = piece(s => { mountains(s, 660, [[90, 626], [220, 652], [330, 620]], '#8fb0b8'); ground(s, [[0, 760], [140, 724], [300, 672], [470, 652], [600, 676]], '#5f9a54'); for (let i = 0; i < 16; i++) { const x = rnd(i) * 580, y = 770 + rnd(i + 3) * 80; s.line([[x, y], [x + 5, y - 14]], '#7fb56a', 4); } }, 11);
      const oak = piece(s => { s.poly([[430, 700], [446, 470], [430, 130], [494, 130], [488, 470], [520, 700]], '#7a4a2a'); s.line([[462, 300], [390, 220]], '#7a4a2a', 20); for (const [x, y, r] of [[350, 176, 54], [420, 150, 66], [510, 160, 72], [576, 220, 54], [300, 210, 34]]) s.disc(x, y, r, C.forest, r * .8); for (const [x, y] of [[340, 190], [420, 168], [500, 184], [560, 230]]) s.disc(x, y, 26, C.green, 18); }, 14);
      const boy = sitter({ h: 340, robe: '#3f8a5a', trim: C.pale, hair: C.dark, eyes: 'none', smile: -1, look: -1, collar: '#c2402a', boots: '#3f7fb0', belt: C.wine });
      return (g, u) => {
        drift(g, u, [[20, 240, .7, 7]]); g.drawImage(hill, 0, 0); g.drawImage(oak, 0, 0);
        many(6, i => { const k = (u * .09 + i / 6) % 1; g.save(); g.translate(330 + rnd(i) * 230 + Math.sin(k * 9 + i) * 30, 220 + k * 560); g.rotate(k * 8 + i); dot(g, 0, 0, 10, '#7fb56a', 5); g.restore(); });
        [[92, .3], [196, .5], [300, .7]].forEach(([x, at]) => cup(g, x, lerp(980, 786, pop(u, at, .5)), { s: .86 }));
        const y = 806; boy(g, 452, y, { alpha: on(u, .5, .4), a: Math.sin(u * 1.2) * .008 });
        // arms folded; his eyes only wander over now and then
        const peek = u > 3.4 ? Math.max(0, Math.sin((u - 3.4) * .9)) : 0, nudge = on(u, 1.4, .5) * (6 + Math.sin(u * 2.6) * 9), ey = y - 293; for (const d of [-1, 1]) { const ex = 452 + d * 15 - 11 - peek * 3; if (peek > .4) dot(g, ex, ey, 6, C.dark, 7); else stroke(g, [[ex - 8, ey], [ex, ey + 4], [ex + 8, ey]], C.dark, 4); }
        reach(g, '#3f8a5a', 410, y - 238, 482, y - 184, .95); reach(g, '#3f8a5a', 494, y - 238, 420, y - 176, .95);
        const come = go(u, 1.1, 1), hx = lerp(-260, 168, come) + nudge; glow(g, hx + 50, 446, 150, '#fff6d0', come * (.5 + .3 * Math.sin(u * 3))); stamp(g, PALM(), hx - 40, 520, { s: .82, sx: -1 }); cup(g, hx + 56, 440 + Math.sin(u * 2.6) * 4, { s: .92 }); if (come >= 1) many(3, i => twinkle(g, hx + 56 + Math.cos(u * 2 + i * 2.1) * 64, 420 + Math.sin(u * 2 + i * 2.1) * 52, 11, C.white, u));
        spray(g, u, on(u, 2) * .6, 10);
      };
    },
  }),
  // Five: he looks at what spilled. Behind him, two are still standing
  story({
    sky: ['#4a5674', '#8e93a8', '#c9b8a8'], bannerAt: 3.4, settleAt: 4.8,
    build() {
      const land = piece(s => { ground(s, [[0, 650], [200, 640], [600, 656]], '#6a7a6e'); castle(s, 110, 648, .8, '#8f8f98', '#5a4a6a'); ground(s, [[0, 760], [600, 752]], '#8a8272'); }, 11);
      const bridge = piece(s => { s.poly([[380, 700], [380, 664], [430, 642], [540, 642], [600, 660], [600, 700]], '#a39c90'); for (const x of [440, 530]) s.disc(x, 700, 32, '#4f7f9a', 34); }, 8);
      // bowed under a long cloak: only a little of the face can be seen
      const him = prop(300, 520, s => {
        s.poly([[96, 150], [150, 118], [206, 150], [246, 500], [54, 500]], '#352b40'); s.poly([[96, 150], [130, 140], [112, 500], [54, 500]], '#2a2233'); s.poly([[176, 146], [206, 150], [246, 500], [196, 500]], '#2a2233');
        for (const [x1, x2] of [[128, 112], [150, 150], [172, 192]]) s.line([[x1, 210], [x2, 486]], '#4a3e58', 5);
        s.poly([[84, 128], [90, 62], [128, 28], [178, 40], [204, 92], [212, 160], [160, 176], [100, 168]], '#352b40'); s.disc(120, 104, 34, C.skin, 38); s.poly([[88, 92], [104, 62], [146, 62], [158, 112], [138, 92], [112, 86]], C.dark);
        s.line([[84, 132], [90, 66], [128, 32], [172, 44]], '#4a3e58', 11); s.line([[94, 106], [102, 111], [110, 107]], C.dark, 4); s.line([[122, 107], [130, 111], [138, 106]], C.dark, 4); s.line([[104, 129], [112, 125], [121, 129]], '#a4545a', 4); s.poly([[96, 156], [150, 178], [208, 154], [196, 190], [106, 190]], '#42364e'); s.disc(152, 176, 9, C.steel);
      }, 11);
      return (g, u) => {
        stamp(g, GREY(), 130 + Math.sin(u * .2) * 20, 240, { s: 1.2, alpha: .8 }); stamp(g, GREY(), 450 - Math.sin(u * .2) * 20, 200, { s: 1, alpha: .7 }); const hope = on(u, 3, 1.4); glow(g, 470, 560, 280, '#ffe6b0', hope * .7); rays(g, 480, 600, u * .05, `rgba(255,240,200,${.16 * hope})`, 10, 600);
        g.drawImage(land, 0, 0); sea(g, u, 690, { rows: 2, colours: ['#5f8fa8', '#4f7f9a'], gap: 26, high: 3, pace: 1.6, to: 768 }); g.drawImage(bridge, 0, 0); fill(g, [[0, 758], [600, 752], [600, 900], [0, 900]], '#8a8272'); K.rain(g, u, { n: 26, alpha: 1 - hope });
        // three go over, one after another, and what was in them runs out
        [[70, .8, -1.5, '#b8303f'], [160, 1.1, -1.75, '#b8303f'], [104, 1.4, 1.5, '#5f9a6a']].forEach(([x, at, a, wine], i) => { const fall = go(u, at, .45), wet = go(u, at + .3, 1.4); dot(g, x - 16 + i * 10, 818 + i * 13, 74 * wet, wine, 15 * wet); cup(g, x, 782 + fall * 22 + i * 13, { s: .84, a: a * fall }); });
        [[446, .4], [534, .55]].forEach(([x, at], i) => { const t = pop(u, at, .5); glow(g, x, 770, 110, '#ffe6a0', hope * (.7 + .2 * Math.sin(u * 2 + i))); cup(g, x, 790 + i * 14, { s: .92 * t }); if (hope > .3) many(3, j => twinkle(g, x + Math.cos(u * 1.6 + j * 2.1 + i) * 52, 760 + Math.sin(u * 1.6 + j * 2.1 + i) * 46, 9 * hope, C.white, u)); });
        const sob = Math.sin(u * 2.2) * 2; stamp(g, him, 296, 842 + sob * .5, { ay: .97, a: -.02 - .02 * Math.sin(u * 1.1), alpha: on(u, .2, .5) });
        many(2, i => { const k = (u * .7 + i * .5) % 1; if (u > 1.5) dot(g, 254 - i * 6, 470 + k * 320, 5, '#c8e6f4', 9); }); spray(g, u, hope, 16);
      };
    },
  }),
  // Six: a child gives a child a cup of flowers, in a yard you half remember
  story({
    sky: ['#8fcbe4', '#f7e3b4', '#f7cfa0'], bannerAt: 2.8, settleAt: 4, bursts: [[2.1, 300, 610, [C.white, '#f29ab0', C.pale]]],
    build() {
      const yard = piece(s => { s.poly([[0, 330], [70, 270], [140, 330], [140, 700], [0, 700]], '#d8b878'); s.poly([[-10, 336], [70, 262], [150, 336]], '#a8583a'); s.poly([[330, 420], [600, 420], [600, 700], [330, 700]], '#e6c98c'); s.poly([[304, 430], [370, 320], [600, 320], [600, 430]], '#8a7f9a'); for (const [x, y] of [[48, 400], [92, 470], [390, 480], [500, 480]]) { s.poly([[x - 18, y + 26], [x - 18, y - 16], [x, y - 30], [x + 18, y - 16], [x + 18, y + 26]], '#7a4a2a'); s.line([[x, y - 26], [x, y + 26]], C.pale, 4); } s.poly([[430, 700], [430, 590], [460, 566], [490, 590], [490, 700]], '#7a4a2a'); ground(s, [[0, 700], [600, 694]], '#d8bd84'); for (let i = 0; i < 26; i++) s.line([[rnd(i) * 600, 716 + rnd(i + 4) * 130], [rnd(i) * 600 + 34, 716 + rnd(i + 4) * 130]], '#c2a468', 4); }, 10);
      const boy = folk({ h: 350, robe: '#3f7fb8', trim: C.pale, legs: '#c2402a', hat: 'hood', hatColour: '#c23a2c', look: 1 }), girl = folk({ h: 280, robe: '#e8b04a', trim: C.white, hair: '#c8862f', long: true, look: -1, dots: C.white, hat: 'scarf', hatColour: '#f7e3b4' });
      const bunch = (g, x, y, s, u) => { if (s <= 0) return; stroke(g, [[x, y + 16 * s], [x - 2, y - 22 * s]], C.green, 6 * s); for (const d of [-1, 1]) dot(g, x + d * 19 * s, y - 4 * s, 15 * s, C.green, 7 * s); flower(g, x, y - 32 * s, 15 * s, C.white, C.gold, 5); };
      return (g, u) => {
        rays(g, 520, 150, u * .06, 'rgba(255,250,220,.2)', 14, 900); g.drawImage(yard, 0, 0);
        const potted = (x, y, at, s) => { cup(g, x, y, { s: s * pop(u, at, .5) }); bunch(g, x, y - 62 * s, s * pop(u, at + .6, .5), u); };
        potted(70, 690, .3, .74); const come = go(u, .5, .9), give = go(u, 1.5, .6), bx = lerp(-120, 218, come), hand = lerp(bx + 60, 316, give), hy = 640 + Math.sin(u * 1.6) * 3;
        boy(g, bx, 816, { a: .04 * give }); girl(g, 430, 816, { a: -.03 * give, alpha: on(u, .4, .4) }); glow(g, hand, hy - 40, 120, '#fff6d0', on(u, 2.1) * .8); cup(g, hand, hy, { s: .86 }); bunch(g, hand, hy - 56, .9, u); reach(g, '#3f7fb8', bx + 36, 604, hand - 16, hy + 14, .9); reach(g, '#e8b04a', 404, 644, lerp(404, hand + 30, give), lerp(720, hy + 20, give), .8);
        [[70, .8], [190, .95], [420, 1.1], [540, 1.25]].forEach(([x, at]) => potted(x, 828, at, .72));
        butterfly(g, 330 + Math.sin(u * .8) * 90, 480 + Math.sin(u * 1.7) * 46, 13, '#f29ab0', u); butterfly(g, 180 + Math.cos(u * .7) * 60, 430 + Math.sin(u * 1.3) * 40, 10, C.white, u, 3); motes(g, u, { n: 22, colours: [C.white, '#fbd0dc', C.pale], speed: 30, sway: 34, size: 6, shape: 'petal', alpha: on(u, 1.8) });
      };
    },
  }),
  // Seven: every cup holds a wish. Which of them is real?
  story({
    sky: ['#3a3a78', '#7a6fb4', '#e0a8c0'], bannerAt: 3.3, settleAt: 4.6,
    build() {
      const him = folk({ h: 380, robe: '#1b1630', trim: '#2a2348', behind: true, hair: '#1b1630', legs: '#1b1630', boots: '#1b1630', belt: '#2a2348' });
      const wishes = [
        prop(110, 110, s => { s.disc(55, 60, 30, '#f0c09a', 36); for (let i = 0; i < 9; i++) s.disc(55 + Math.cos(Math.PI + i * .39) * 32, 48 + Math.sin(Math.PI + i * .39) * 28, 13, '#e0a03e'); s.disc(45, 60, 4, C.dark); s.disc(65, 60, 4, C.dark); s.line([[46, 78], [55, 83], [64, 78]], '#a4545a', 4); }),
        prop(110, 110, s => { s.poly([[24, 104], [34, 44], [76, 44], [86, 104]], C.white); s.disc(55, 36, 20, C.white); for (let i = 0; i < 10; i++) s.line([[55 + Math.cos(i * .628) * 34, 48 + Math.sin(i * .628) * 40], [55 + Math.cos(i * .628) * 46, 48 + Math.sin(i * .628) * 52]], C.red, 6); }),
        prop(110, 110, s => { s.line(many(22, i => [55 + Math.sin(i * .5) * 26, 104 - i * 4]), '#4f9a5a', 13); s.disc(56, 14, 15, '#4f9a5a', 11); s.line([[68, 12], [82, 8]], C.red, 4); s.disc(60, 11, 3, C.dark); }),
        prop(120, 120, s => castle(s, 60, 112, .78, '#e2cfe8', '#5f6fc0')),
        prop(110, 110, s => { for (const [x, y, k] of [[34, 84, C.red], [58, 90, '#5fb0e8'], [80, 82, C.gold], [46, 66, '#6fd08a'], [68, 64, '#e88ac0'], [56, 44, C.white]]) { s.disc(x, y, 13, k); s.disc(x - 4, y - 4, 4, C.white); } s.line(ringPath(56, 80, 40, 18, .2, 3), C.gold, 5); }),
        prop(110, 110, s => { for (let i = 0; i < 16; i++) { const a = i * .393; s.disc(55 + Math.cos(a) * 32, 58 + Math.sin(a) * 34, 11, i % 2 ? C.green : C.forest, 8); } s.disc(55, 92, 10, C.red); }),
        prop(120, 110, s => { s.poly([[20, 100], [40, 62], [70, 58], [92, 74], [84, 102]], '#4a7ac0'); s.line([[66, 64], [80, 40], [70, 24]], '#4a7ac0', 17); s.poly([[78, 34], [48, 24], [54, 12], [84, 14]], '#4a7ac0'); s.poly([[40, 64], [10, 28], [24, 74]], '#7aa0e0'); s.disc(64, 18, 3, C.pale); }),
      ];
      const at = [[108, 268], [300, 230], [492, 268], [70, 470], [226, 440], [386, 440], [534, 470]];
      return (g, u) => {
        for (let i = 0; i < 40; i++) twinkle(g, rnd(i + 2) * 600, 130 + rnd(i + 60) * 420, 2 + 3 * Math.max(0, Math.sin(u * 2 + i)), '#e8dcff');
        many(7, i => stamp(g, CLOUD(), ((i * 130 + u * (5 + i)) % 860) - 130, 540 - (i % 3) * 120 + Math.sin(u * .6 + i) * 10, { s: 1.05, alpha: .5 }));
        // one at a time each wish glows as if it were the one
        const turn = Math.max(0, u - 3) * .8, chosen = Math.floor(turn) % 7; at.forEach(([x, y], i) => {
          const t = pop(u, .6 + i * .2, .55), fy = y + Math.sin(u * 1.3 + i * 1.4) * 9, lit = u > 3 && i === chosen ? Math.sin((turn % 1) * 3.14) : 0; stamp(g, CLOUD(), x, fy + 60, { s: .72 * t }); glow(g, x, fy - 50, 100, ['#ffd0b0', '#ffffff', '#a8ffb8', '#d8c8ff', '#fff0a0', '#c8ffc8', '#a8c8ff'][i], .35 * t + lit * .65);
          cup(g, x, fy + 18, { s: .86 * t }); stamp(g, wishes[i], x, fy - 38 + Math.sin(u * 2 + i) * 4, { s: pop(u, 1.1 + i * .2, .6) * (.96 + lit * .2), ay: .95, alpha: u > 3 ? .62 + lit * .38 : 1, a: Math.sin(u * 1.5 + i) * .05 });
        });
        const y = lerp(1300, 850, go(u, .1, .8)), k = clamp((u - 1.4) / .5); him(g, 290, y); reach(g, '#1b1630', 256, y - 238, lerp(220, 168, k), lerp(y - 130, y - 296, k), 1, '#1b1630'); reach(g, '#1b1630', 326, y - 238, lerp(350, 424, k), lerp(y - 130, y - 270 + Math.sin(u * 2) * 8, k), 1, '#1b1630'); motes(g, u, { n: 26, colours: ['#e8dcff', '#ffd0e8', C.pale], speed: -20, sway: 26, size: 5, shape: 'star', alpha: on(u, 1.6) });
      };
    },
  }),
  // Eight: eight good cups, a gap in the stack, and someone already walking
  story({
    sky: ['#101c44', '#2f4a7f', '#6a7fa8'], bannerAt: 3.1, settleAt: 4.5,
    build() {
      const rocks = piece(s => { s.poly([[0, 690], [0, 560], [70, 500], [140, 570], [190, 640], [230, 690]], '#2f4a4a'); s.poly([[330, 700], [380, 560], [450, 480], [540, 520], [600, 460], [600, 700]], '#24383f'); s.poly([[300, 720], [420, 640], [600, 600], [600, 740]], '#35544f'); }, 11);
      const near = piece(s => ground(s, [[0, 790], [300, 776], [600, 792]], '#4a5f58'), 11);
      const walker = folk({ h: 260, robe: '#c2392c', trim: '#8a2430', cape: '#a82c28', legs: '#7a6a54', behind: true, hair: C.dark });
      const stack = [[90, 812], [192, 818], [294, 812], [396, 818], [498, 812], [140, 712], [242, 712], [448, 712]];
      return (g, u) => {
        for (let i = 0; i < 44; i++) twinkle(g, rnd(i + 2) * 600, 130 + rnd(i + 9) * 350, 2 + 3 * Math.max(0, Math.sin(u * 1.4 + i)), '#dbe6ff');
        const my = 268, up = go(u, .1, 1); glow(g, 210, my, 220, '#fff3b0', .7 * up); dot(g, 210, my + (1 - up) * 120, 74, C.pale); g.save(); g.beginPath(); g.arc(210, my, 74, 0, 7); g.clip(); dot(g, 210 + 40 + Math.sin(u * .25) * 12, my - 8, 66, 'rgba(120,96,40,.45)'); g.restore(); K.stroke(g, [[180, my + 2], [190, my + 6], [200, my + 2]], '#8a6420', 4); stroke(g, ringPath(196, my + 22, 14, 6, .4, 2.8), '#8a6420', 4);
        sea(g, u, 610, { rows: 4, colours: ['#2f5f88', '#285478', '#214868', '#1b3c58'], gap: 40, high: 5, pace: .8 }); for (let i = 0; i < 6; i++) stroke(g, [[210 - 44 + i * 5 + Math.sin(u + i) * 14, 632 + i * 22], [210 + 44 - i * 5 + Math.sin(u + i) * 14, 632 + i * 22]], 'rgba(255,243,196,.4)', 4);
        g.drawImage(rocks, 0, 0);
        // up the far bank and away, a little smaller with every step
        const t = clamp((u - 1.6) / 9), x = lerp(330, 500, t), y = lerp(716, 634, t), s = lerp(.96, .56, t), step = Math.abs(Math.sin(u * 3.2)) * 5; g.save(); g.globalAlpha *= on(u, 1, .5); walker(g, x, y - step, { s, a: Math.sin(u * 3.2) * .03 + .05 }); stroke(g, [[x + 52 * s, y - 170 * s - step], [x + 62 * s, y - step * .2]], C.wood, 7 * s); reach(g, '#a82c28', x + 24 * s, y - 158 * s - step, x + 52 * s, y - 120 * s - step, .7 * s); g.restore();
        g.drawImage(near, 0, 0); stack.forEach(([cx, cy], i) => cup(g, cx, lerp(1050, cy, pop(u, .3 + i * .11, .5)), { s: .84 })); const gap = .5 + .5 * Math.sin(u * 2); g.save(); g.setLineDash([7, 9]); stroke(g, [[304, 666], [386, 666], [376, 700], [358, 714], [358, 738], [374, 752], [316, 752], [332, 738], [332, 714], [314, 700], [304, 666]], `rgba(255,243,196,${.3 + .4 * gap})`, 4); g.restore();
        K.wind(g, u, { n: 4, top: 380, bottom: 680, speed: 120, colour: 'rgba(210,225,255,.35)' });
      };
    },
  }),
  // Nine: the wish came true, and he would like you to notice
  story({
    sky: ['#f2b63c', '#fbd766', '#fdeba8'], bannerAt: 3, settleAt: 4.2, bursts: [[2.5, 300, 330, [C.pale, C.white, C.red, '#5fa0d8']]], flashes: [2.5],
    build() {
      const room = piece(s => { ground(s, [[0, 760], [600, 760]], '#e0a93c'); const x0 = 40; for (let i = 0; i < 10; i++) s.poly([[x0 + i * 52, 420], [x0 + 52 + i * 52, 420], [x0 + 52 + i * 52, 780], [x0 + i * 52, 780]], i % 2 ? '#3f6fa8' : '#4a7fb8'); s.poly([[24, 404], [576, 404], [576, 440], [24, 440]], C.wood); s.line([[24, 440], [576, 440]], C.gold, 6); s.poly([[180, 740], [420, 740], [430, 812], [170, 812]], C.brown); }, 11);
      const him = sitter({ h: 440, robe: '#f3e6d6', trim: '#c23a2c', hat: 'turban', hatColour: '#c23a2c', hair: C.brown, smile: 2.2, boots: '#c9a24a', belt: '#c23a2c' });
      const at = many(9, i => { const a = Math.PI * (1.08 + i * .105); return [300 + Math.cos(a) * 250, 470 + Math.sin(a) * 210]; });
      return (g, u) => {
        const glad = on(u, 2.5, .4); rays(g, 300, 420, u * .14, `rgba(255,255,255,${.14 + .14 * glad})`); g.drawImage(room, 0, 0);
        at.forEach(([x, y], i) => { const t = pop(u, .5 + i * .2, .45), wave = Math.max(0, Math.sin(u * 3 - i * .55)) * glad; glow(g, x, y - 20, 70, '#fff6d0', t * (.4 + wave * .6)); cup(g, x, y - wave * 9, { s: .84 * t }); if (wave > .92) twinkle(g, x + 18, y - 58, 16, C.white, u); });
        const y = lerp(520, 0, go(u, .1, .8)), breathe = Math.sin(u * 1.7); him(g, 300, 832 + y, { sx: 1 + breathe * .008 }); reach(g, '#f3e6d6', 240, 556 + y, 344, 622 + y + breathe * 2, 1.25); reach(g, '#f3e6d6', 360, 556 + y, 262, 634 + y + breathe * 2, 1.25);
        motes(g, u, { n: 26, colours: [C.white, C.pale, '#f2b45a'], speed: -30, sway: 20, size: 5, shape: 'star', alpha: glad });
      };
    },
  }),
  // Ten: the rainbow comes out over a small house, and nobody wants to be anywhere else
  story({
    sky: ['#4fa8dc', '#a8dcf0', '#fbeec0'], bannerAt: 3.2, settleAt: 4.5, bursts: [[2.9, 300, 420, [C.white, C.pale, '#f29ab0', '#8fd4f0']]],
    build() {
      const land = piece(s => { ground(s, [[0, 660], [160, 628], [330, 650], [600, 622]], '#8fc06a'); s.poly([[430, 640], [430, 588], [510, 588], [510, 640]], '#f7ead0'); s.poly([[416, 592], [470, 550], [524, 592]], C.red); s.poly([[462, 640], [462, 610], [480, 610], [480, 640]], C.wood); for (const [x, y] of [[390, 646], [556, 640], [60, 660]]) tree(s, x, y, .7); s.poly([[0, 700], [180, 676], [330, 720], [600, 690], [600, 730], [330, 760], [180, 716], [0, 742]], '#5fb7d8'); ground(s, [[0, 750], [200, 730], [600, 756]], '#6fae54'); }, 10);
      const mum = folk({ h: 300, robe: '#3f6fb0', trim: '#c8dcf4', hair: '#8a4a2a', long: true, behind: true }), dad = folk({ h: 316, robe: '#c2502c', trim: C.pale, legs: '#3f6fb0', hair: C.dark, behind: true }), kids = [folk({ h: 190, robe: '#e8b04a', trim: C.white, legs: '#c2602a', hair: '#c8862f', look: 1 }), folk({ h: 180, robe: '#5fa0d8', trim: C.white, hair: '#8a3a1c', long: true, look: -1 })];
      const bands = ['232,90,90', '245,150,60', '250,214,80', '110,190,110', '90,160,230', '150,110,210'];
      return (g, u) => {
        const k = K.ease((u - .3) / 1.6); rays(g, 300, 640, u * .05, 'rgba(255,255,255,.16)'); g.lineCap = 'butt'; bands.forEach((rgb, i) => { g.strokeStyle = `rgba(${rgb},.62)`; g.lineWidth = 17; g.beginPath(); g.arc(300, 560, 330 - i * 16, Math.PI, Math.PI + Math.PI * k); g.stroke(); });
        drift(g, u, [[40, 470, .8, 4], [470, 500, .7, -3]]);
        many(10, i => { const a = Math.PI * (1.06 + i * .0978), t = pop(u, .8 + i * .13, .5), x = 300 + Math.cos(a) * 290, y = 560 + Math.sin(a) * 290 + Math.sin(u * 1.8 + i * .6) * 5; glow(g, x, y, 54, '#fff6d0', t * .6); cup(g, x, y, { s: .64 * t, a: Math.sin(u * 1.4 + i) * .05 }); });
        g.drawImage(land, 0, 0); const come = go(u, 1.2, .7), lift = go(u, 2.1, .6), sway = Math.sin(u * 1.3) * 6;
        g.save(); g.globalAlpha *= come; mum(g, 214, 808); dad(g, 134, 812); reach(g, '#c2502c', 100, 612, lerp(90, 52, lift), lerp(690, 502 + sway, lift), .8); reach(g, '#3f6fb0', 248, 618, lerp(262, 296, lift), lerp(690, 508 - sway, lift), .8); reach(g, '#c2502c', 166, 616, 204, 650, .7);
        // the children have found something better than looking at rainbows
        const ang = u * 2.2; kids.forEach((kid, i) => { const a = ang + i * 3.14, x = 440 + Math.cos(a) * 46, y = 812 + Math.sin(a) * 12 - Math.abs(Math.sin(u * 6 + i)) * 12; kid(g, x, y, { a: Math.sin(ang) * .08, sx: Math.sin(a) > 0 ? 1 : -1 }); }); g.restore();
        motes(g, u, { n: 22, colours: [C.white, '#f29ab0', C.pale], speed: 30, sway: 30, size: 6, shape: 'petal', alpha: on(u, 2.8) }); for (let i = 0; i < 3; i++) bird(g, (u * 34 + i * 60) % 760 - 80, 400 + i * 22 + Math.sin(u * 1.4 + i) * 10, 9, C.white, u, i);
      };
    },
  }),
  // Page: the fish has something to say
  story({
    sky: ['#a8c8d8', '#dfe4dc', '#fbe0c8'], bannerAt: 2.8, settleAt: 4, bursts: [[1.9, 186, 430, ['#a8dcf4', C.white, '#5fb0d8']]],
    build() {
      const shore = piece(s => ground(s, [[0, 784], [600, 776]], '#e2cb94'), 10);
      const kid = folk({ h: 440, robe: '#6fa8d8', trim: '#f29ab0', legs: '#f2a8b8', hat: 'scarf', hatColour: '#3f7fb8', hair: '#c8862f', dots: '#f7d0dc', look: -1, boots: '#e0a03e' });
      const fish = prop(110, 90, s => { s.disc(50, 44, 34, '#4a9ac8', 25); s.disc(46, 52, 26, '#a8dcf4', 14); s.poly([[78, 44], [106, 22], [104, 66]], '#3f7fb0'); s.poly([[40, 22], [56, 4], [66, 24]], '#3f7fb0'); s.disc(32, 38, 8, C.white); });
      return (g, u) => {
        drift(g, u, [[60, 230, .8, 7], [420, 270, .6, 5]]); sea(g, u, 640, { rows: 4, gap: 40, high: 10, colours: ['#5fb0d0', '#4a9ac0', '#3a86b0', '#2f739c'] }); g.drawImage(shore, 0, 0);
        const y = lerp(1320, 840, go(u, .2, .8)), cx = 176, cy = y - 326, leap = u < 1.8 ? 0 : 1, talk = Math.max(0, Math.sin(u * 7)) * (Math.sin(u * 1.1) > -.2 ? 1 : 0); kid(g, 340, y, { a: -.02 + Math.sin(u * 1.4) * .015 });
        // it goes back down for breath, then pops up with another thought
        const w = u - 1.8, peek = leap * (w < .5 ? K.back(w / .5) : .82 + .18 * Math.sin(w * 1.6)), fy = cy - 34 - 66 * peek; glow(g, cx, fy, 110, '#d9f3ff', leap * .7);
        g.save(); g.beginPath(); g.rect(0, 0, 600, cy - 52); g.clip(); stamp(g, fish, cx, fy, { s: 1.15, sx: -1, a: Math.sin(u * 5) * .1 }); dot(g, cx + 21, fy - 8, 5, C.dark); dot(g, cx + 44, fy + 8, 3 + talk * 6, '#24405c', 2 + talk * 7); g.restore();
        cup(g, cx, cy, { s: 1.05 }); reach(g, '#6fa8d8', 294, y - 276, cx + 6, cy + 34); reach(g, '#6fa8d8', 386, y - 276, 424, y - 186); if (leap) { sparks(g, w, cx, cy - 60, { n: 14, reach: 120, colours: DEW }); many(4, i => { const k = (u * .5 + i / 4) % 1; g.strokeStyle = `rgba(240,252,255,${1 - k})`; g.lineWidth = 3; g.beginPath(); g.arc(cx + 50 + k * 60 + i * 5, fy - 20 - k * 80, 6 + k * 9, 0, 7); g.stroke(); }); }
        spray(g, u, leap, 18);
      };
    },
  }),
  // Knight: he could gallop. He would spill it
  story({
    sky: ['#7fb8d4', '#cfe0e0', '#f7dcb0'], bannerAt: 2.9, settleAt: 4.1,
    build() {
      const far = piece(s => { mountains(s, 640, [[90, 560], [190, 620], [470, 540], [560, 600]], '#b08a7a', '#f4ecd8'); ground(s, [[0, 670], [600, 660]], '#9aac6a'); for (const x of [70, 150, 540]) tree(s, x, 676, .62); }, 9);
      const bank = piece(s => ground(s, [[0, 800], [600, 792]], '#d8bd84'), 10);
      const horse = steed({ coat: '#e6e2ea', mane: '#8f8a9c', rein: '#3f7fb8', cloth: '#5fa0d8' });
      const rider = folk({ h: 310, robe: C.silver, trim: '#3f7fb8', legs: C.steel, cape: '#c2394a', hat: 'helmet', hatColour: '#5fa0d8', look: -1, boots: C.steel, dots: '#c2394a' });
      return (g, u) => {
        drift(g, u, [[40, 220, .8, 8], [410, 190, .7, 6]]); g.drawImage(far, 0, 0); sea(g, u, 716, { rows: 3, colours: ['#6fbcd8', '#5aa8c8', '#4a96b8'], gap: 24, high: 4, pace: 1.5, to: 806 }); g.drawImage(bank, 0, 0);
        const come = go(u, .2, 2), x = lerp(900, 336, come), nod = Math.sin(u * 3.2) * .014; horse(g, x, 832, u, { s: 1.12, swing: .17, pace: 3.2, a: nod, lift: Math.abs(Math.sin(u * 3.2)) * 5 }, gg => {
          gg.save(); gg.translate(0, -216); rider(gg, 0, 46); const cx = -122, cy = -164 - Math.sin(u * 3.2) * 5; glow(gg, cx, cy - 20, 100, '#d9f3ff', on(u, 1.9) * .9); cup(gg, cx, cy, { s: .82, a: -nod * 3 }); reach(gg, C.silver, -28, -152, cx + 8, cy + 26, .85); reach(gg, C.silver, 32, -150, -24, -70, .8);
          for (const d of [-1, 1]) { gg.save(); gg.translate(d * 40 + 2, -262); gg.rotate(d * (.3 + Math.sin(u * 4) * .12)); fill(gg, [[0, 10], [d * 14, -18], [d * 40, -30], [d * 34, -10], [d * 46, 0], [d * 26, 12]], '#dfe9ff'); gg.restore(); } gg.restore(); });
        if (u > 2) many(6, i => { const a = u * 1.3 + i * 1.047; twinkle(g, x - 136 + Math.cos(a) * 62, 412 + Math.sin(a) * 46, 9, i % 2 ? C.white : '#a8dcf4', a); }); motes(g, u, { n: 18, colours: ['#f7a8b4', C.white], speed: 26, sway: 40, size: 6, shape: 'petal', alpha: on(u, 2) }); spray(g, u, on(u, 1.6) * .7, 12);
      };
    },
  }),
  // Queen: a cup with a lid on it. She knows what is inside
  story({
    sky: ['#4a86b8', '#a8d4e4', '#f0dcd8'], bannerAt: 2.8, settleAt: 4.1, bursts: [[2.2, 160, 560, ['#d9f3ff', C.white, C.pale]]],
    build() {
      const seat = throne('#b8a0b4', '#5f8fb8', (s, m) => { for (const [x, y, r] of [[m, 96, 30], [m - 58, 138, 20], [m + 58, 138, 20]]) { s.disc(x, y, r, '#e8d4dc', r * .9); for (let i = -2; i <= 2; i++) s.line([[x, y + r * .8], [x + i * r * .42, y - r * .7]], '#b88a9c', 3); } }, { w: 360, h: 560 });
      const shore = piece(s => { ground(s, [[0, 800], [180, 780], [600, 796]], '#d8c89a'); for (let i = 0; i < 40; i++) s.disc(rnd(i) * 600, 806 + rnd(i + 9) * 50, 7 + rnd(i + 2) * 8, ['#c2705a', '#6f9ab0', '#e8b04a', '#8fa85a', '#f3e6d6'][i % 5], 5 + rnd(i + 2) * 4); }, 9);
      const queen = sitter({ h: 440, robe: C.white, trim: '#8fc4e4', cape: '#6fa8d8', hair: '#e0b04a', long: true, hat: 'crown', eyes: 'closed', look: -1, collar: '#a8d4ec', dots: '#b8dcf0' });
      const chalice = prop(150, 220, s => { s.poly([[34, 92], [116, 92], [104, 140], [46, 140]], C.gold); s.poly([[34, 92], [62, 92], [58, 138], [46, 140]], C.pale); s.poly([[34, 90], [75, 44], [116, 90]], '#e0a93c'); s.line([[75, 44], [75, 16]], C.gold, 8); s.line([[62, 28], [88, 28]], C.gold, 7); s.line([[75, 140], [75, 184]], C.gold, 15); s.disc(75, 194, 38, C.gold, 12); for (const d of [-1, 1]) { s.line([[75 + d * 42, 118], [75 + d * 60, 96], [75 + d * 56, 66]], C.gold, 7); s.disc(75 + d * 56, 58, 11, C.white, 15); } });
      return (g, u) => {
        drift(g, u, [[30, 210, .8, 6], [380, 180, .7, 5]]); const calm = on(u, 1.6, 1.2); sea(g, u, 640, { rows: 4, gap: 42, high: 12 - calm * 6, colours: ['#5fb0d0', '#4a9ac0', '#3a86b0', '#2f739c'] });
        const y = lerp(520, 0, go(u, .1, .9)); stamp(g, seat, 356, 830 + y, { ay: 1 }); g.drawImage(shore, 0, 0); queen(g, 350, 826 + y, { a: Math.sin(u * 1.1) * .006 });
        const cy = 560 + y + Math.sin(u * 1.2) * 4, lit = on(u, 2, .8), breathe = .6 + .3 * Math.sin(u * 1.5); glow(g, 164, cy - 20, 200, '#d9f3ff', lit * breathe); rays(g, 164, cy - 20, u * .2, `rgba(255,255,255,${.22 * lit})`, 10, 170); stamp(g, chalice, 164, cy, { s: 1.02 }); reach(g, C.white, 306, 552 + y, 196, cy + 66); reach(g, C.white, 392, 552 + y, 214, cy + 84);
        // whatever is in there, it sings: soft rings that reach the sea
        if (u > 2) many(3, i => { const k = ((u - 2) * .34 + i / 3) % 1; g.strokeStyle = `rgba(230,248,255,${.6 * (1 - k)})`; g.lineWidth = 4; g.beginPath(); g.arc(164, cy - 20, 60 + k * 190, 0, 7); g.stroke(); }); ripples(g, u, 60, 746, { reach: 70 }); spray(g, u, lit, 20);
      };
    },
  }),
  // King: the sea does what it likes. He does not
  story({
    sky: ['#3a5f8a', '#8fb4c8', '#f0d8b4'], bannerAt: 2.9, settleAt: 4.3, shakes: [[1.1, .8, 7]],
    build() {
      const seat = throne('#a8a4b0', '#3f7fa8', (s, m) => { s.disc(m, 106, 40, '#5fb0d0', 34); for (let i = 0; i < 3; i++) s.line(many(9, j => [m - 32 + j * 8, 92 + i * 14 + Math.sin(j * 1.2) * 4]), C.white, 4); }, { w: 370, h: 560 });
      const king = sitter({ h: 460, robe: '#4a90c8', trim: C.gold, cape: '#e0b84a', hair: '#8a6a3a', beard: '#a88a54', hat: 'crown', collar: '#c23a3a', smile: 0 });
      const ship = prop(150, 150, s => { s.poly([[12, 104], [138, 104], [116, 136], [34, 136]], '#8a3a2a'); s.line([[74, 104], [74, 14]], C.brown, 6); s.poly([[80, 20], [130, 92], [80, 94]], '#e8605a'); s.poly([[68, 28], [68, 94], [22, 90]], '#f29a8a'); });
      const fish = prop(110, 70, s => { s.disc(46, 36, 34, '#f29a4a', 19); s.poly([[74, 36], [106, 12], [104, 60]], '#e8702a'); s.disc(26, 30, 4, C.dark); });
      return (g, u) => {
        const rough = 1 - on(u, 2, 1.6) * .55; drift(g, u, [[60, 200, .9, 20], [400, 240, .7, 15]], GREY()); sea(g, u, 560, { rows: 3, gap: 44, high: 20 * rough, pace: 1.7, colours: ['#4a93b4', '#3f84a8', '#35759a'] });
        const sx = ((u * 22 + 60) % 780) - 90; stamp(g, ship, sx, 596 + Math.sin(u * 1.7) * 16 * rough, { s: .72, ay: .9, a: Math.sin(u * 1.7 + 1) * .16 * rough }); const lp = (u * .42) % 1, fx = 500 + lp * -110, fy = 720 - Math.sin(lp * 3.14) * 190; if (u > 1.4) stamp(g, fish, fx, fy, { s: .82, a: lerp(.9, -.9, lp) });
        // the throne stands on a stone in the middle of it all and never tilts
        const y = lerp(600, 0, go(u, .2, 1)); stamp(g, seat, 300, 812 + y, { ay: 1 }); glow(g, 300, 440 + y, 190, '#fff3d0', on(u, 2) * .7); king(g, 300, 800 + y); cup(g, 166, 566 + y, { s: .98 }); reach(g, '#4a90c8', 242, 520 + y, 170, 598 + y, 1.1); reach(g, '#4a90c8', 358, 520 + y, 428, 610 + y, 1.1); stroke(g, [[430, 660 + y], [430, 540 + y]], C.gold, 12); dot(g, 430, 526 + y, 20, C.gold); dot(g, 426, 522 + y, 8, C.pale);
        sea(g, u + 4, 776, { rows: 3, gap: 34, high: 12 * rough + 3, pace: 1.5, colours: ['#2f739c', '#286690', '#205880'] }); many(7, i => { const k = (u * .8 + rnd(i)) % 1; dot(g, 60 + rnd(i + 3) * 480 + k * 20, 780 - Math.sin(k * 3.14) * 50 * rough, 6 * (1 - k), '#effbff'); }); spray(g, u, on(u, 1.6), 20);
      };
    },
  }),
];
