// The Swords, suit of air: a clear thought cuts through, then hurts, then rests, and in the end learns to be fair.
import * as K from './kit';
const { C, story, piece, folk, sitter, reach, steed, throne, sword, stamp, ground, castle, tree, mountains, sea, ripples, drift, wind, rain, sparks, bird, butterfly, flower, prop, pop, on, go, many, hit, glow, rays, fill, stroke, dot, twinkle, motes, starPath, clamp, lerp, rnd, FIST, GREY, CLOUD } = K;

const HALF = Math.PI;
const gale = (g, u, alpha, o) => wind(g, u, { n: 6, colour: 'rgba(240,246,255,.55)', alpha, ...o });
// light running up a blade
const shine = (g, x, y1, y2, k, r = 26) => { if (k > 0 && k < 1) twinkle(g, x, lerp(y1, y2, k), r * Math.sin(k * 3.14), C.white, k * 3); };
const heartPath = (s, x, y, k, colour) => { const p = many(41, i => { const t = i / 40 * 6.2832; return [x + 16 * Math.sin(t) ** 3 * k, y - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k]; }); s.poly(p, colour); };

export const SWORDS = [
  // Ace: one clean thought, straight up through the clouds
  story({
    sky: ['#4a5f94', '#a4b8d8', '#f0e6dc'], bannerAt: 2.8, settleAt: 4, shakes: [[1.5, .4, 16]], flashes: [1.5], bursts: [[1.5, 310, 250, [C.white, C.pale, C.silver]]],
    build() {
      const peaks = piece(s => { mountains(s, 760, [[90, 660], [190, 740], [320, 676], [430, 746], [530, 650]], '#6f78a4', '#f4f1ff'); ground(s, [[0, 800], [300, 780], [600, 806]], '#58608c'); }, 11);
      const crown = prop(190, 130, s => { s.poly([[20, 104], [8, 40], [52, 72], [70, 18], [95, 64], [120, 18], [138, 72], [182, 40], [170, 104]], C.gold); s.line([[22, 98], [168, 98]], '#c98f2c', 11); for (const [x, y, k] of [[8, 38, C.red], [70, 16, '#5fa0d8'], [120, 16, '#5fa0d8'], [182, 38, C.red]]) s.disc(x, y, 9, k); for (const x of [60, 95, 130]) s.disc(x, 98, 6, C.white); });
      const spray = d => prop(120, 230, s => { s.line(many(12, i => [60 + d * Math.sin(i * .24) * 34, 14 + i * 18]), C.forest, 6); for (let i = 0; i < 11; i++) { const x = 60 + d * Math.sin(i * .24) * 34, y = 18 + i * 18; for (const e of [-1, 1]) s.poly([[x, y], [x + e * 15, y + 5], [x + e * 23, y + 19], [x + e * 6, y + 12]], d > 0 ? '#5f9a54' : C.green); } });
      const palm = spray(1), laurel = spray(-1);
      return (g, u) => {
        const lit = on(u, 1.5, .3); rays(g, 310, 260, u * .1, `rgba(255,255,255,${.12 + .2 * lit})`); g.drawImage(peaks, 0, 0);
        const y = lerp(700, 0, go(u, .3, .9)) - pop(u, 1.2, .3) * 20 + Math.sin(u * 1.4) * 4; glow(g, 310, 250, 210, '#fff6d8', lit * .8);
        // two halves of cloud drift apart where the blade went through
        const part = go(u, 1.5, 1.6); for (const d of [-1, 1]) { stamp(g, GREY(), 310 + d * (60 + part * 190), 300, { s: 1.35, alpha: 1 - part * .5 }); stamp(g, CLOUD(), 310 + d * (40 + part * 230), 360, { s: 1.1, alpha: 1 - part * .4 }); }
        sword(g, 310, 390 + y, { s: 1.24 }); stamp(g, FIST(), 214, 602 + y, { s: 1.12, sx: -1 }); const t = pop(u, 1.7, .5), cy = 216 + y; if (t > 0) { stamp(g, laurel, 248, cy + 10, { ay: .05, s: t * .96, a: .18 + Math.sin(u * 1.6) * .05 }); stamp(g, palm, 372, cy + 10, { ay: .05, s: t * .96, a: -.18 - Math.sin(u * 1.6) * .05 }); stamp(g, crown, 310, cy, { s: t }); }
        shine(g, 310, 560 + y, 160 + y, (u % 3.2) / .8); if (lit) many(6, i => { const k = (u * .4 + i / 6) % 1, d = i % 2 ? 1 : -1; dot(g, 310 + d * (46 + k * 46), 560 + y - Math.sin(k * 3.14) * 30 + k * 60, 6, '#ffd94a', 9); }); gale(g, u, .5 + lit * .5);
      };
    },
  }),
  // Two: eyes covered, arms crossed. She cannot choose yet, and the tide will wait
  story({
    sky: ['#1f3a6a', '#5f86b0', '#c8d4dc'], bannerAt: 3, settleAt: 4.2, bursts: [[1.7, 300, 440, [C.white, C.silver, C.pale]]],
    build() {
      const rocks = piece(s => { for (const [x, y, k] of [[90, 640, 1], [190, 666, .6], [500, 650, 1.1]]) s.poly([[x - 56 * k, y], [x - 30 * k, y - 30 * k], [x + 6 * k, y - 42 * k], [x + 40 * k, y - 20 * k], [x + 58 * k, y]], '#5a5f7c'); }, 8);
      const shore = piece(s => { ground(s, [[0, 770], [600, 764]], '#b8b4ac'); s.poly([[170, 730], [430, 730], [440, 826], [160, 826]], '#8f94a4'); s.line([[170, 734], [430, 734]], '#c4c8d4', 8); }, 11);
      const her = sitter({ h: 430, robe: C.white, trim: '#b8c4dc', hair: C.dark, eyes: 'blind', smile: -.3, long: true, boots: '#f0c09a' });
      return (g, u) => {
        for (let i = 0; i < 30; i++) twinkle(g, rnd(i + 2) * 600, 130 + rnd(i + 9) * 280, 2 + 2.6 * Math.max(0, Math.sin(u * 1.5 + i)), '#eaf0ff');
        glow(g, 460, 230, 150, '#fff6c8', .8); dot(g, 460, 230, 46, C.pale); dot(g, 478, 220, 42, '#355a86'); const still = on(u, 1.8, 1.4); sea(g, u, 570, { rows: 4, gap: 44, high: 12 - still * 9, pace: 1.3 - still * .6, colours: ['#4a86ac', '#3f789e', '#356a90', '#2b5c80'] }); g.drawImage(rocks, 0, 0);
        for (let i = 0; i < 6; i++) stroke(g, [[460 - 34 + i * 4 + Math.sin(u + i) * 9, 590 + i * 22], [460 + 34 - i * 4 + Math.sin(u + i) * 9, 590 + i * 22]], 'rgba(255,246,200,.45)', 4); g.drawImage(shore, 0, 0);
        const y = lerp(520, 0, go(u, .2, .8)), cross = K.back((u - 1.2) / .5) * (u > 1.2 ? 1 : 0), breathe = Math.sin(u * 1.3), tilt = lerp(.05, .62, cross) + breathe * .012;
        her(g, 300, 822 + y); const hy = 604 + y + breathe * 2; for (const d of [-1, 1]) sword(g, 300 + d * (30 + Math.sin(tilt) * 218), hy - Math.cos(tilt) * 208, { s: 1.12, a: d * tilt }); reach(g, C.white, 244, 552 + y, 326, hy - 6, 1.1); reach(g, C.white, 356, 552 + y, 274, hy + 2, 1.1);
        if (u > 1.7) sparks(g, u - 1.7, 300, hy - 34, { n: 16, reach: 130 }); shine(g, 300 + 250, 480 + y, 300 + y, ((u - 2) % 4) / .9, 22); gale(g, u, .35, { n: 3, bottom: 560, speed: 90 });
      };
    },
  }),
  // Three: the thing you did not want to know. Rain first; then the rain stops
  story({
    sky: ['#4a4f6c', '#8a8fa8', '#c4b8bc'], bannerAt: 3.6, settleAt: 5, shakes: [[.9, .35, 12], [1.5, .35, 13], [2.1, .45, 18]], bursts: [[2.1, 300, 470, [C.red, '#e8606a', C.wine]]],
    build() {
      const big = prop(440, 420, s => { heartPath(s, 220, 200, 11.6, C.red); heartPath(s, 212, 192, 9.6, '#d8434a'); s.disc(136, 124, 26, '#ef8a8a', 17); }, 14);
      const seam = [[300, 372], [282, 430], [312, 478], [286, 540], [302, 610]];
      const blades = [[0, .9, 0], [-.62, 1.5, -1], [.62, 2.1, 1]];
      return (g, u) => {
        const clear = on(u, 3.3, 1.8), hurt = blades.reduce((q, b) => q + hit(u, b[1] + .12, .35), 0), slow = 1.1; // a heartbeat, slower than it was
        glow(g, 300, 470, 330, '#ffd8c8', clear * .7); rays(g, 300, 300, u * .06, `rgba(255,244,220,${.18 * clear})`); const beat = Math.max(0, Math.sin(u * 6.2832 / slow)) ** 6; for (const [x, y, s] of [[110, 230, 1.3], [300, 190, 1.5], [500, 236, 1.3]]) stamp(g, GREY(), x + (x - 300) * clear * .5 + Math.sin(u * .4 + x) * 8, y - clear * 30, { s, alpha: 1 - clear * .55 });
        rain(g, u, { n: 54, alpha: 1 - clear, slant: 120 }); const t = pop(u, .1, .6), size = t * (1 + beat * .035 - hurt * .06), back0 = blades.map(([a, at], i) => ({ a, k: go(u, at, .16), at }));
        // tips behind, heart, then hilts in front: it goes right through
        const blade = (b, i) => { g.save(); g.translate(300, 480); g.rotate(b.a); sword(g, 0, lerp(-760, -46, b.k), { s: 1.3, a: HALF }); g.restore(); };
        g.save(); g.beginPath(); g.rect(0, 540, 600, 360); g.clip(); back0.forEach(blade); g.restore(); stamp(g, big, 300, 480, { s: size, a: Math.sin(u * 30) * .02 * hurt, ay: .5 });
        g.save(); g.beginPath(); g.rect(-40, -40, 680, 500); g.clip(); back0.forEach(blade); g.restore(); back0.forEach(b => { if (b.k >= 1) { g.save(); g.translate(300, 480); g.rotate(b.a); dot(g, 0, -20, 22, C.wine, 7); g.restore(); } });
        // at the end a line of gold runs along the crack: mended is not the same as never broken
        const mend = clamp((u - 3.6) / 1.4); if (mend > 0) { const n = mend * 4, p = [seam[0]]; for (let i = 1; i <= 4; i++) { const q = clamp(n - i + 1); if (q > 0) p.push([lerp(seam[i - 1][0], seam[i][0], q), lerp(seam[i - 1][1], seam[i][1], q)]); } stroke(g, p, '#ffe39a', 9); stroke(g, p, C.gold, 4); twinkle(g, ...p.at(-1), 16, C.white, u); }
        motes(g, u, { n: 16, colours: ['#fff6d8', C.pale], speed: -22, sway: 14, size: 4, alpha: clear });
      };
    },
  }),
  // Four: not beaten. Resting
  story({
    sky: ['#3a3f58', '#6a6f88', '#a09a94'], bannerAt: 3, settleAt: 4.4,
    build() {
      const chapel = piece(s => { ground(s, [[0, 0], [600, 0]], '#8a879a'); for (let y = 46; y < 720; y += 62) { s.line([[0, y], [600, y]], '#7a7789', 4); for (let x = ((y / 62) | 0) % 2 * 50; x < 600; x += 100) s.line([[x, y], [x, y + 62]], '#7a7789', 4); } ground(s, [[0, 760], [600, 760]], '#6a6474'); }, 0);
      const glass = piece(s => { s.poly([[52, 480], [52, 230], [134, 150], [216, 230], [216, 480]], '#3a3648'); const panes = ['#d8525a', '#5fa0d8', '#e8b84a', '#6fb87a', '#a87ac8', '#f2dca0']; for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) s.poly([[64 + q * 48, 238 + r * 47], [106 + q * 48, 238 + r * 47], [106 + q * 48, 278 + r * 47], [64 + q * 48, 278 + r * 47]], panes[(r * 2 + q * 5) % 6]); s.poly([[84, 228], [134, 170], [184, 228]], '#e8b84a'); s.disc(134, 206, 15, C.white); }, 9);
      const tomb = piece(s => { s.poly([[60, 690], [560, 690], [540, 820], [80, 820]], '#c9a85a'); s.poly([[44, 672], [576, 672], [576, 698], [44, 698]], '#e3c67a'); s.line([[88, 716], [532, 716]], '#a8843f', 5); s.line([[88, 804], [532, 804]], '#a8843f', 5); }, 13);
      const knight = prop(480, 170, s => { s.poly([[120, 70], [300, 58], [330, 82], [336, 132], [100, 136]], '#4f74ac'); s.poly([[14, 92], [120, 74], [120, 134], [14, 132]], '#6a8cc0'); s.line([[60, 86], [60, 132]], '#3f6298', 4); s.poly([[4, 74], [22, 70], [26, 134], [6, 134]], '#5a3a2a'); s.line([[130, 80], [320, 72]], C.gold, 5); s.poly([[336, 104], [440, 98], [452, 138], [330, 140]], C.white); s.disc(384, 84, 38, C.skin, 34); s.poly([[380, 48], [412, 52], [426, 88], [414, 112], [402, 88], [392, 62]], '#c8862f'); s.line([[360, 80], [366, 85], [373, 81]], C.dark, 4); s.line([[362, 100], [370, 102], [376, 99]], '#a4545a', 4); s.disc(382, 98, 7, '#e58f7c', 5); });
      return (g, u) => {
        g.drawImage(chapel, 0, 0); g.drawImage(glass, 0, 0); const light = on(u, 1.4, 1.6);
        // coloured light crosses the floor and stops on him
        ['232,96,96', '95,160,216', '255,214,110', '111,184,122'].forEach((rgb, i) => { const x = 70 + i * 40, sway = Math.sin(u * .3 + i) * 8; fill(g, [[x, 240], [x + 34, 240], [x + 290 + sway + i * 22, 700], [x + 180 + sway + i * 22, 700]], `rgba(${rgb},${.2 * light})`); });
        [[330, .3], [430, .5], [530, .7]].forEach(([x, at]) => sword(g, x, lerp(-260, 336, K.back(clamp((u - at) / .6))), { s: .86, a: HALF })); g.drawImage(tomb, 0, 0); const breathe = Math.sin(u * 1.05); g.save(); g.globalAlpha *= on(u, .5, .7); stamp(g, knight, 304, 676, { ay: .86, sy: 1 + breathe * .022 }); g.save(); g.translate(262, 600 - breathe * 3); g.rotate(-.08); for (const d of [-6, 6]) { g.save(); g.translate(d, 0); g.rotate(d * .02); dot(g, 0, -14, 10, C.skin, 28); g.restore(); } dot(g, 0, 18, 24, '#4f74ac', 13); g.restore(); g.restore();
        sword(g, 306, 762, { s: 1.02, a: -HALF / 2, alpha: on(u, .9, .5) }); glow(g, 330, 590, 220, '#fff3d0', light * (.5 + breathe * .1)); many(3, i => { const k = (u * .26 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(k * 3.14) * light * .8; g.font = `italic ${22 + k * 20}px Georgia, serif`; g.fillStyle = C.white; g.fillText('z', 440 + k * 60 + Math.sin(k * 6) * 10, 560 - k * 130); g.restore(); });
        motes(g, u, { n: 26, colours: ['#fff6d8', C.pale], speed: 9, sway: 18, size: 3.6, top: 200, bottom: 700, alpha: light });
      };
    },
  }),
  // Five: he has all the swords, and nobody to show them to
  story({
    sky: ['#4a6a8c', '#9aaec0', '#d8cfc0'], bannerAt: 3, settleAt: 4.3,
    build() {
      const land = piece(s => { mountains(s, 620, [[110, 590], [240, 612], [420, 580], [540, 606]], '#7f8fa8'); }, 7), shore = piece(s => ground(s, [[0, 730], [280, 716], [600, 740]], '#c4b48c'), 11);
      const him = folk({ h: 430, robe: '#4f8a54', trim: '#c23a2c', legs: '#c23a2c', hair: '#e0642c', smile: 1.8, look: -1, boots: '#c9a24a' });
      const gone = [folk({ h: 230, robe: '#e8a84a', trim: C.brown, legs: '#7a6a54', behind: true, hair: C.dark }), folk({ h: 170, robe: '#8fa8c8', trim: C.brown, legs: '#7a6a54', behind: true, hair: '#8a4a2a' })];
      return (g, u) => {
        for (const [i, [x, y, s]] of [[60, 220, 1.2], [260, 180, .9], [470, 240, 1.3]].entries()) { const px = ((x + u * (16 + i * 5) + 160) % 920) - 160; stamp(g, GREY(), px, y, { s, sy: .55, a: -.12 }); } g.drawImage(land, 0, 0); sea(g, u, 610, { rows: 4, gap: 30, high: 7, colours: ['#6f9ab4', '#5f8ba8', '#527e9c', '#467090'], pace: 1.5, to: 740 }); g.drawImage(shore, 0, 0);
        // the other two get smaller and do not turn round
        const t = clamp((u - .6) / 9); [[208, 762, .06], [88, 744, 0]].forEach(([x, y, d], i) => { const step = Math.abs(Math.sin(u * 2.6 + i)) * 4; gone[i](g, x - t * 60, y - t * 34 - step, { s: lerp(1, .7, t), a: Math.sin(u * 2.6 + i) * .03, alpha: on(u, .3, .4) }); });
        [[90, 818, 1.9, .8], [262, 826, -1.75, 1]].forEach(([x, y, a, at]) => { const k = go(u, at, .4); sword(g, x, lerp(y - 220, y, k), { s: .74, a: a + (1 - k) * 3, alpha: on(u, at, .1) }); if (u > at + .4) sparks(g, u - at - .4, x, y, { n: 8, reach: 50 }); });
        const y = lerp(1300, 838, go(u, .2, .8)), smug = Math.sin(u * 1.4), wave = Math.max(0, u - 2) ; g.save(); g.translate(0, 0); [[470, -.16], [500, .04], [532, .22]].forEach(([x, a], i) => sword(g, x - 6, y - 330 + i * 5, { s: .96, a: a + smug * .015 })); him(g, 410, y, { a: smug * .014 }); reach(g, '#c23a2c', 462, y - 270, 486, y - 206); reach(g, '#c23a2c', 362, y - 270, 326, y - 176); sword(g, 322, y - 82, { s: .92, a: HALF + smug * .02 }); g.restore();
        gale(g, u, .9, { n: 8, speed: 260 }); if (wave > 0) motes(g, u, { n: 12, colours: ['#a8843f', '#7a8a4a'], speed: 30, sway: 90, size: 6, shape: 'petal', alpha: .8 });
      };
    },
  }),
  // Six: the water behind is rough. The water ahead is not
  story({
    sky: ['#6f86a8', '#b4c4d0', '#f2e0c4'], bannerAt: 3, settleAt: 4.4,
    build() {
      const far = piece(s => { ground(s, [[330, 560], [440, 536], [600, 528], [600, 600], [330, 600]], '#8fa88a'); for (const [x, k] of [[470, .7], [530, .9], [580, .7]]) tree(s, x, 548, k, '#5f7f6a', '#7f9f84'); }, 7);
      const boat = prop(440, 150, s => { s.poly([[10, 30], [430, 12], [386, 124], [70, 128]], C.wood); s.line([[16, 34], [424, 17]], '#c27a44', 11); for (const y of [64, 92]) s.line([[44, y], [404, y - 8]], '#6b3a1c', 4); });
      const ferry = folk({ h: 300, robe: '#e0a04a', trim: C.brown, legs: '#7f9a5a', hair: C.dark, behind: true }), mum = sitter({ h: 220, robe: '#c9a05a', trim: '#a8803f', hat: 'hood', hatColour: '#c9a05a', eyes: 'closed', smile: -.3, look: 1 }), kid = sitter({ h: 150, robe: '#6f9ac0', trim: C.white, hair: '#8a4a2a', behind: true });
      return (g, u) => {
        const t = go(u, .1, 7), bx = lerp(120, 300, t); glow(g, 540, 400, 320, '#fff3d0', .4 + t * .5); drift(g, u, [[80, 220, .9, 5]], GREY()); drift(g, u, [[430, 190, .7, 4]]); g.drawImage(far, 0, 0);
        // one sea in two moods: the waves flatten from left to right
        ['#6f9fb8', '#5f91ac', '#5283a0', '#467594'].forEach((colour, r) => { const y = 590 + r * 56 + (r === 3 ? 26 : 0), pts = many(33, i => { const x = -20 + i * 20, wild = lerp(17, 1.5, clamp((x - 60) / 420)); return [x, y + Math.sin(x * .05 + u * (1.6 + r * .2) + r * 2) * wild]; });
          if (r === 3) { const rock = Math.sin(u * 1.4) * lerp(.05, .012, t), by = 706 + Math.sin(u * 1.4 + 1) * lerp(8, 2, t); g.save(); g.globalAlpha *= on(u, .1, .5); g.translate(bx + 20, by); g.rotate(rock); many(6, i => sword(g, 36 + i * 27, -108 - (i % 2) * 12, { s: .62, a: HALF + (i - 2.5) * .012 })); mum(g, -34, -6); kid(g, -106, -2); const push = Math.sin(u * 1.4) * .1; ferry(g, -150, 14, { a: push * .5 }); stroke(g, [[-120 - push * 160, -330], [-72 + push * 240, 150]], C.brown, 11); reach(g, '#6f9ac0', -122, -178, -112 - push * 110, -248, .85); reach(g, '#6f9ac0', -126, -172, -92 + push * 20, -128, .85); stamp(g, boat, 0, 34, {}); g.restore(); }
          fill(g, [...pts, [620, 900], [-20, 900]], colour); stroke(g, pts, 'rgba(235,250,255,.4)', 3); });
        ripples(g, u, bx + 190, 826, { reach: 100 }); for (let i = 0; i < 4; i++) bird(g, 380 + i * 44 + Math.sin(u * .5 + i) * 20, 330 + (i % 2) * 26 + Math.sin(u + i) * 8, 9, '#4a5a78', u, i); gale(g, u, .5, { n: 4, bottom: 560 });
      };
    },
  }),
  // Seven: he got away with it. Almost
  story({
    sky: ['#e8a83c', '#f7cd62', '#fbe8a8'], bannerAt: 2.9, settleAt: 4.2,
    build() {
      const camp = piece(s => { ground(s, [[0, 690], [600, 680]], '#d8b05a'); for (const [x, k, a, b] of [[430, 1, '#c23a4a', C.white], [540, 1.2, '#5f7fc0', C.pale], [330, .7, '#7a4f9a', C.white]]) { s.poly([[x - 60 * k, 690], [x - 52 * k, 600 - 20 * k], [x, 560 - 40 * k], [x + 52 * k, 600 - 20 * k], [x + 60 * k, 690]], a); for (const d of [-1, 0, 1]) s.poly([[x + d * 36 * k - 8 * k, 690], [x + d * 30 * k - 6 * k, 596 - 20 * k], [x + d * 30 * k + 6 * k, 596 - 20 * k], [x + d * 36 * k + 8 * k, 690]], b); s.line([[x, 562 - 40 * k], [x, 520 - 40 * k]], C.brown, 5); s.poly([[x, 520 - 40 * k], [x + 30 * k, 532 - 40 * k], [x, 544 - 40 * k]], a); } ground(s, [[0, 780], [600, 772]], '#c2923f'); }, 11);
      const thief = folk({ h: 380, robe: '#c98f4a', trim: '#a8582c', legs: '#5f8fc0', hat: 'turban', hatColour: '#c23a2c', hair: C.dark, eyes: 'none', smile: 1.5, look: 1, boots: '#c23a2c' });
      const guard = folk({ h: 110, robe: '#4a3a3a', trim: '#7a5a3a', hair: '#2a1c1c' });
      return (g, u) => {
        rays(g, 460, 300, u * .06, 'rgba(255,255,255,.14)', 12); g.drawImage(camp, 0, 0); [[520, .2], [570, .3]].forEach(([x, at]) => sword(g, x, lerp(1000, 690, pop(u, at, .5)), { s: .8, a: HALF }));
        // tiptoe, stop, look back, tiptoe
        const cycle = Math.max(0, u - .5) % 3.4, going = cycle < 2.3 ? cycle : 2.3, n = Math.floor(Math.max(0, u - .5) / 3.4), walked = clamp((n * 2.3 + going) / 4.6), x = lerp(560, 230, K.ease(walked)), tip = cycle < 2.3 ? Math.abs(Math.sin(cycle * 4.1)) : 0, y = 834 - tip * 17, lookBack = cycle > 2.3;
        thief(g, x, y, { a: -.1 + tip * .05 }); many(5, i => sword(g, x - 26 + i * 9, y - 196 + i * 9, { s: .82, a: -.86 - i * .13 + tip * .03 })); const ey = y - 299, ex = x - 29; for (const d of [-1, 1]) dot(g, ex + d * 17 + (lookBack ? 9 : -7), ey, 6, C.dark, lookBack ? 9 : 7); if (lookBack) { g.font = 'bold 54px Georgia, serif'; g.fillStyle = C.red; g.fillText('!', x + 40, y - 390 - Math.sin((cycle - 2.3) * 3) * 9); }
        reach(g, '#c98f4a', x + 26, y - 232, x + 22, y - 146); reach(g, '#c98f4a', x - 66, y - 240, x - 96, y - 196); many(4, i => { const k = (u * .8 + i / 4) % 1; if (!lookBack) dot(g, x + 26 + k * 40, 836 - k * 10, 5 + 10 * k, `rgba(240,214,150,${.6 * (1 - k)})`); });
        // far off, three guards have started to point
        const seen = on(u, 3.6, .5); many(3, i => { guard(g, 60 + i * 44, 694 - seen * Math.abs(Math.sin(u * 5 + i)) * 9, { alpha: .9 }); if (seen) reach(g, '#4a3a3a', 72 + i * 44, 624, 72 + i * 44 + 34 * seen, 612 - seen * 14, .34); });
      };
    },
  }),
  // Eight: the ropes are loose. The gap is right there. She has not tried
  story({
    sky: ['#6a7088', '#a8a8b4', '#d4c4b8'], bannerAt: 3.3, settleAt: 4.8,
    build() {
      const land = piece(s => { s.poly([[430, 660], [470, 520], [520, 470], [600, 480], [600, 660]], '#7a7488'); castle(s, 540, 486, .66, '#9a94a4', '#a84a4a'); ground(s, [[0, 690], [600, 680]], '#a8987c'); ground(s, [[0, 770], [600, 780]], '#8a7a62'); s.poly([[40, 830], [180, 800], [330, 818], [470, 796], [560, 826], [480, 860], [120, 860]], '#7fa8b8'); }, 10);
      const her = folk({ h: 400, robe: '#d85a3c', trim: '#a83a2c', hair: C.dark, long: true, eyes: 'blind', smile: -.8, belt: '#d85a3c' });
      const posts = [[52, .2], [112, .32], [172, .44], [398, .56], [446, .68], [494, .8], [540, .92], [582, 1.04]];
      return (g, u) => {
        const hope = on(u, 3, 1.4); drift(g, u, [[70, 220, 1, 6], [400, 180, .9, 5]], GREY()); g.drawImage(land, 0, 0); glow(g, 290, 640, 320, '#fff0c8', hope * .6); fill(g, [[230, 130], [352, 130], [400, 840], [190, 840]], `rgba(255,248,220,${.2 * hope})`);
        posts.forEach(([x, at], i) => { const k = go(u, at, .22); sword(g, x, lerp(-300, 634 + (i % 3) * 18, k), { s: 1.02, a: HALF }); if (k >= 1) many(3, j => { const q = (u - at - .22) / .6; if (q < 1) dot(g, x + (j - 1) * 20 * q, 834 - q * 20, 5 + 10 * q, `rgba(210,196,164,${.6 * (1 - q)})`); }); });
        const y = 838, sway = Math.sin(u * 1.3) * .022, ease = on(u, 3, 1.2); her(g, 288, y, { a: sway, alpha: on(u, .1, .4) }); g.save(); g.translate(288, y); g.rotate(sway); [[-232, 62], [-206, 66], [-160, 72], [-132, 76]].forEach(([by, w], i) => { const slack = ease * (10 + i * 5) + Math.sin(u * 2 + i) * 2 * ease; stroke(g, many(9, j => { const q = j / 4 - 1; return [q * w * (1 + ease * .06), by + (1 - q * q) * slack + i % 2 * 6]; }), '#e8dcc4', 13); stroke(g, many(9, j => { const q = j / 4 - 1; return [q * w * (1 + ease * .06), by + 3 + (1 - q * q) * slack + i % 2 * 6]; }), '#c4b494', 3); }); const loose = ease * 70; stroke(g, [[66, -200], [84 + Math.sin(u * 2) * 6, -180 + loose * .5], [78 + Math.sin(u * 2 + 1) * 9, -160 + loose]], '#e8dcc4', 9); g.restore();
        ripples(g, u, 290, 836, { reach: 80, rate: .35 }); butterfly(g, 330 + Math.sin(u * .9) * 66, 440 + Math.sin(u * 1.9) * 38, 12, C.white, u, 1); motes(g, u, { n: 14, colours: ['#fff6d8', C.pale], speed: -20, sway: 12, size: 4, left: 200, right: 390, alpha: hope });
      };
    },
  }),
  // Nine: three in the morning
  story({
    sky: ['#0b0d1f', '#141a38', '#24284c'], bannerAt: 3.3, settleAt: 4.8,
    build() {
      const bed = piece(s => { s.poly([[0, 690], [560, 690], [560, 830], [0, 830]], '#5a3420'); s.poly([[24, 716], [250, 716], [250, 806], [24, 806]], '#7a4a2c'); s.line([[44, 790], [90, 740], [130, 780], [170, 736], [230, 786]], '#a8703f', 6); s.poly([[0, 650], [220, 650], [230, 694], [0, 694]], '#e8e4f0'); }, 12);
      const quilt = piece(s => { s.poly([[190, 640], [556, 620], [590, 700], [584, 850], [216, 850]], '#3f6fa8'); for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) { const x = 222 + q * 60 + r * 3, y = 646 + r * 50; s.poly([[x, y], [x + 54, y - 3], [x + 56, y + 42], [x + 2, y + 45]], (r + q) % 2 ? '#e8b84a' : '#4a86bc'); if ((r + q) % 2) { for (let i = 0; i < 5; i++) s.disc(x + 28 + Math.cos(i * 1.257) * 8, y + 21 + Math.sin(i * 1.257) * 8, 7, C.red); s.disc(x + 28, y + 21, 5, C.pale); } } }, 12);
      const her = prop(260, 340, s => { s.poly([[70, 130], [186, 126], [214, 330], [44, 330]], C.white); s.line([[90, 180], [80, 320]], '#d4d8ec', 6); s.line([[170, 176], [186, 320]], '#d4d8ec', 6); s.poly([[72, 70], [90, 34], [140, 24], [180, 52], [190, 150], [150, 168], [80, 156]], '#8a5a34'); s.disc(120, 96, 44, C.skin, 46); s.poly([[74, 90], [82, 48], [130, 36], [168, 66], [170, 108], [146, 74], [104, 72]], '#8a5a34'); s.line([[92, 180], [84, 140], [104, 100]], C.white, 34); s.line([[172, 178], [166, 140], [142, 100]], C.white, 34); for (const [x, d] of [[104, -1], [140, 1]]) { s.disc(x, 94, 20, C.skin, 28); for (let i = 0; i < 3; i++) s.line([[x - 9 + i * 9, 78], [x - 9 + i * 9, 104]], '#d09a74', 2.5); } });
      return (g, u) => {
        // the worries line up on the wall, one after another, each a little faster than the last
        const dawn = on(u, 4.6, 5); fill(g, [[430, 170], [560, 170], [560, 330], [430, 330]], '#2a3a6a'); g.save(); g.globalAlpha *= dawn; fill(g, [[430, 170], [560, 170], [560, 330], [430, 330]], '#e8a07a'); g.restore(); glow(g, 495, 250, 150, dawn > .4 ? '#ffd0a0' : '#8fa8e8', .5); if (dawn < .6) { dot(g, 512, 226, 20, C.pale); dot(g, 522, 220, 18, '#2a3a6a'); } stroke(g, [[495, 170], [495, 330]], '#4a3a3a', 7); stroke(g, [[430, 250], [560, 250]], '#4a3a3a', 7); stroke(g, [[430, 170], [560, 170], [560, 330], [430, 330], [430, 170]], '#5a4438', 10);
        let at = .4; many(9, i => { at += .3 - i * .022; const t = go(u, at, .3), y = 178 + i * 46, press = Math.sin(u * 1.1 + i * .5) * 5; sword(g, lerp(-420, 214, t) + press, y, { s: .92, a: HALF / 2, alpha: t * (1 - dawn * .62) }); });
        g.drawImage(bed, 0, 0); const sob = Math.sin(u * 2.4) * 3, y = lerp(860, 692, pop(u, .2, .5)); glow(g, 330, 560, 220, '#8fa8e8', .5); glow(g, 340, 560, 260, '#ffd8b0', dawn * .6); stamp(g, her, 336, y + sob, { ay: .97, a: .02 + sob * .003 }); g.drawImage(quilt, 0, 0);
        const heart = Math.max(0, Math.sin(u * 5.6)) ** 5; const q = g.createRadialGradient(300, 520, 200, 300, 520, 560); q.addColorStop(0, 'rgba(6,6,20,0)'); q.addColorStop(1, `rgba(6,6,20,${(.55 + heart * .2) * (1 - dawn * .7)})`); g.fillStyle = q; g.fillRect(-40, -40, 680, 980); motes(g, u, { n: 14, colours: ['#ffe6c0', C.pale], speed: -12, sway: 14, size: 3.6, alpha: dawn });
      };
    },
  }),
  // Ten: it cannot get any worse, and look, there is light under the clouds
  story({
    sky: ['#08080f', '#12131f', '#2a2434'], bannerAt: 3.5, settleAt: 5, shakes: [[2.2, .6, 14]],
    build() {
      const land = piece(s => { mountains(s, 640, [[100, 606], [230, 634], [400, 600], [540, 630]], '#2a3a5c'); }, 6), shore = piece(s => ground(s, [[0, 744], [600, 736]], '#5f5444'), 11);
      // only a red cloak, fallen flat; the story is in the swords
      const cloak = piece(s => { s.poly([[40, 812], [90, 768], [200, 750], [340, 756], [470, 748], [548, 782], [570, 818], [420, 836], [180, 838]], '#a8272c'); s.poly([[90, 800], [210, 770], [330, 780], [460, 768], [530, 800], [400, 816], [190, 820]], '#c23a34'); for (const [a, b] of [[150, 190], [270, 280], [380, 372], [480, 460]]) s.line([[a, 770], [b, 824]], '#8a1c26', 5); }, 9);
      const row = many(10, i => [104 + i * 45, .3 + i * .17 - i * i * .004, (rnd(i + 3) - .5) * .14]);
      return (g, u) => {
        const dawn = on(u, 2.9, 2.4), rise = lerp(690, 606, on(u, 3, 7)); g.save(); g.beginPath(); g.rect(-40, 420, 680, 230); g.clip(); const q = g.createLinearGradient(0, 430, 0, 640); q.addColorStop(0, 'rgba(232,140,60,0)'); q.addColorStop(.6, `rgba(247,178,70,${.8 * dawn})`); q.addColorStop(1, `rgba(255,232,150,${dawn})`); g.fillStyle = q; g.fillRect(-40, 420, 680, 230); g.restore(); glow(g, 300, rise, 320, '#ffd88a', dawn * .9); rays(g, 300, rise, u * .04, `rgba(255,226,150,${.16 * dawn})`, 14); dot(g, 300, rise, 44, `rgba(255,243,196,${dawn})`);
        for (const [x, y, s] of [[60, 200, 1.6], [260, 170, 1.8], [470, 210, 1.7], [160, 290, 1.4], [400, 300, 1.5]]) { g.save(); g.globalAlpha *= .8; stamp(g, GREY(), x + Math.sin(u * .15 + x) * 16 + (x - 300) * dawn * .12, y - dawn * 34, { s, sy: .7 }); g.fillStyle = 'rgba(8,8,16,.0)'; g.restore(); }
        g.drawImage(land, 0, 0); sea(g, u, 650, { rows: 3, gap: 28, high: 3, colours: ['#4a5f84', '#3c5074', '#304264'], pace: .7, to: 748 }); for (let i = 0; i < 4; i++) stroke(g, [[300 - 60 + i * 8 + Math.sin(u + i) * 12, 664 + i * 20], [300 + 60 - i * 8 + Math.sin(u + i) * 12, 664 + i * 20]], `rgba(255,226,150,${.6 * dawn})`, 5); g.drawImage(shore, 0, 0); g.drawImage(cloak, 0, 0);
        row.forEach(([x, at, a], i) => { const k = go(u, at, .18); if (u > at) { sword(g, x, lerp(-260, 612 + (i % 3) * 14, k), { s: .98, a: HALF + a }); if (dawn > .1) { g.save(); g.globalAlpha *= dawn * .8; stroke(g, [[x + 5 - a * 160, 560], [x + 5 + a * 90, 700]], '#ffe6a8', 3); g.restore(); } if (k >= 1) sparks(g, u - at - .18, x, 770, { n: 6, reach: 44, life: .35 }); } });
        for (let i = 0; i < 3; i++) if (dawn > .3) bird(g, ((u * 30 + i * 90) % 760) - 80, 470 + i * 26 + Math.sin(u + i) * 9, 9, '#1c1a2c', u, i); motes(g, u, { n: 18, colours: ['#ffe6a8', C.pale], speed: -18, sway: 14, size: 4, top: 420, alpha: dawn });
      };
    },
  }),
  // Page: every question at once, and a wind to match
  story({
    sky: ['#3f8fcc', '#a4d4ec', '#f0ead0'], bannerAt: 2.7, settleAt: 3.9, shakes: [[1.6, .3, 8]], bursts: [[1.6, 380, 280, [C.white, C.silver, C.pale]]],
    build() {
      const hill = piece(s => { mountains(s, 720, [[90, 680], [220, 716], [470, 670], [560, 706]], '#7f94c0'); ground(s, [[0, 820], [120, 780], [260, 744], [400, 750], [520, 790], [600, 830]], '#6fa858'); for (let i = 0; i < 14; i++) { const x = rnd(i) * 560 + 20, y = 800 + rnd(i + 4) * 50; s.line([[x, y], [x + 12, y - 16]], '#8fc06a', 5); } }, 12);
      const kid = folk({ h: 420, robe: '#a87ab8', trim: C.pale, legs: '#e8c04a', hair: '#8a5a2a', look: -1, boots: '#c2502c', collar: C.white, smile: .6 });
      return (g, u) => {
        drift(g, u, [[40, 260, 1, 62], [300, 190, .8, 48], [500, 380, 1.1, 74], [150, 470, .7, 54]]); g.drawImage(hill, 0, 0); for (let i = 0; i < 5; i++) bird(g, ((u * 70 + i * 52) % 800) - 100, 200 + (i % 3) * 24 + Math.sin(u * 1.3 + i) * 10, 9, '#3a4a78', u, i);
        const y = lerp(1260, 776, go(u, .2, .8)), lean = Math.sin(u * 1.8) * .035 - .03, swing = u < 1.6 ? lerp(1.5, .2, K.back(clamp((u - 1.2) / .4))) : .2 + Math.sin(u * 1.8) * .1; g.save(); g.translate(290, y); g.rotate(lean);
        // hair and hem both want to leave
        for (let i = 0; i < 4; i++) stroke(g, many(8, j => [26 + j * 13, -372 + i * 13 + Math.sin(u * 7 - j * .7 + i) * (2 + j * 1.5)]), '#8a5a2a', 13 - i); kid(g, 0, 0); fill(g, [...many(6, j => [70 + j * 11, -146 + Math.sin(u * 6 - j) * (2 + j * 2)]), ...many(6, j => [125 - j * 11, -112 + Math.sin(u * 6 - 5 + j) * (10 - j * 1.4)])], '#a87ab8'); g.save(); g.translate(82, -282); g.rotate(swing); sword(g, 0, -170, { s: 1.1 }); g.restore(); reach(g, C.pale, 46, -262, 84, -288); reach(g, C.pale, -44, -262, 74, -254); g.restore();
        if (u > 1.6) { const k = ((u - 1.6) % 3.5) / .5; if (k < 1) { g.strokeStyle = `rgba(255,255,255,${.8 * (1 - k)})`; g.lineWidth = 12 * (1 - k) + 2; g.beginPath(); g.arc(380, y - 300, 220, -2.4 + k, -1.1 + k); g.stroke(); } } gale(g, u, 1, { n: 10, speed: 420 }); motes(g, u, { n: 18, colours: ['#8fc06a', C.pale, C.white], speed: 20, sway: 120, size: 6, shape: 'petal', alpha: on(u, 1) });
      };
    },
  }),
  // Knight: straight at it. He will think about it afterwards
  story({
    sky: ['#3a5a88', '#8fa8c4', '#dcd8d0'], bannerAt: 2.6, settleAt: 3.8, shakes: [[1, 1, 13]], bursts: [[1, 300, 780, ['#8fa86a', '#c4b48c', C.white]]],
    build() {
      const horse = steed({ coat: '#eef0f6', mane: '#a4acc4', rein: '#4a6ab0', cloth: '#6f86c0' });
      const rider = folk({ h: 300, robe: C.steel, trim: C.silver, legs: C.steel, cape: '#a8272c', hat: 'helmet', hatColour: '#c23a2c', look: -1, boots: '#4a4f68', smile: -.6 });
      const thorn = prop(140, 200, s => { s.line([[70, 196], [82, 120], [96, 60]], '#3a3a4c', 12); for (const [x, y, r] of [[90, 60, 34], [58, 84, 26], [112, 92, 24]]) s.disc(x, y, r, '#4a5f58', r * .7); });
      return (g, u) => {
        for (const [i, [x, y, s]] of [[60, 210, 1.3], [300, 170, 1], [520, 260, 1.4], [180, 330, 1]].entries()) stamp(g, GREY(), ((x + u * (150 + i * 40)) % 980) - 190, y, { s, sy: .5, a: -.1 });
        for (let i = 0; i < 10; i++) { const x = ((i * 130 + u * 260) % 1040) - 220; fill(g, [[x, 700], [x + 90, 640 + rnd(i) * 30], [x + 190, 700]], '#7f8aa4'); } fill(g, [[-40, 700], [640, 690], [640, 940], [-40, 940]], '#a8a06a'); many(4, i => stamp(g, thorn, ((i * 240 + u * 620) % 960) - 150, 730, { ay: .97, a: .3 })); fill(g, [[-40, 790], [640, 782], [640, 940], [-40, 940]], '#8f8a52'); for (let i = 0; i < 12; i++) { const x = ((i * 90 + u * 900) % 1080) - 200; stroke(g, [[x, 812 + (i % 3) * 16], [x + 70, 810 + (i % 3) * 16]], 'rgba(214,206,150,.7)', 5); }
        const x = lerp(1040, 330, go(u, .2, .9)), gallop = Math.sin(u * 13); horse(g, x, 818, u, { s: 1.14, swing: .72, pace: 13, a: -.06 + gallop * .035, lift: 14 + gallop * 14 }, gg => {
          fill(gg, [...many(8, i => [10 + i * 26, -356 + i * 6 + Math.sin(u * 14 - i * .8) * (3 + i * 3)]), ...many(8, i => [192 - i * 23, -216 + Math.sin(u * 14 - 5.6 + i * .8) * (24 - i * 3)])], '#c23a2c'); gg.save(); gg.translate(0, -212); gg.rotate(-.2); rider(gg, 0, 46); reach(gg, C.steel, 30, -148, -46, -86, .8); gg.save(); gg.translate(-92, -214); gg.rotate(-.55 + gallop * .04); sword(gg, 0, -150, { s: .98 }); gg.restore(); reach(gg, C.steel, -28, -150, -94, -216, .85); gg.restore(); });
        many(10, i => { const k = (u * 2.2 + i / 10) % 1; dot(g, x + 60 + k * 260, 822 - k * 70 * rnd(i + 3), 8 + 28 * k, `rgba(220,212,170,${.6 * (1 - k)})`); }); gale(g, u, 1, { n: 14, speed: 1100, top: 160, bottom: 800 }); motes(g, u, { n: 18, colours: ['#a8843f', '#6f8a4a'], speed: 30, sway: 200, size: 6, shape: 'petal' });
      };
    },
  }),
  // Queen: tell her the truth. She already knows, and she will be kind about it
  story({
    sky: ['#5a86b4', '#b4d0e0', '#f0e8dc'], bannerAt: 2.8, settleAt: 4, bursts: [[1.8, 176, 300, [C.white, C.silver, C.pale]]],
    build() {
      const seat = throne('#a8a0b4', '#e8dcec', (s, m) => { for (const [x, y, k] of [[m, 110, 1.4], [m - 62, 160, .8], [m + 62, 160, .8]]) for (const d of [-1, 1]) { s.disc(x + d * 15 * k, y - 7 * k, 15 * k, '#d8b8e0', 13 * k); s.disc(x + d * 11 * k, y + 12 * k, 10 * k, '#c49ad0', 9 * k); } }, { w: 350, h: 560 });
      const base = piece(s => { ground(s, [[0, 770], [180, 756], [600, 774]], '#8fa87a'); for (const [x, k] of [[56, .7], [560, .8]]) tree(s, x, 780, k, '#4a6a5a', '#6f8f74'); ground(s, [[0, 816], [600, 816]], '#a8a498'); }, 11);
      const queen = sitter({ h: 440, robe: '#e8ecf6', trim: '#5f7fc0', cape: '#6f86c4', hair: '#6a4a3a', long: true, hat: 'crown', collar: '#c23a4a', dots: '#a8bce4', look: 1, smile: .4 });
      return (g, u) => {
        drift(g, u, [[50, 300, 1.2, 10], [420, 230, 1, 8], [230, 520, 1.3, 13], [560, 560, 1.1, 9]]); g.drawImage(base, 0, 0); const y = lerp(520, 0, go(u, .1, .9)); stamp(g, seat, 316, 842 + y, { ay: 1 }); glow(g, 316, 440 + y, 170, '#fff', .5 * on(u, 1.8)); queen(g, 316, 828 + y);
        const lift = pop(u, 1.3, .5), sy = lerp(620, 470, lift) + y; sword(g, 176, sy, { s: 1.24 }); reach(g, '#6f86c4', 260, 548 + y, 178, sy + 176, 1.05); const beckon = Math.sin(u * 1.5) * 10, open = go(u, 1.9, .7); reach(g, '#6f86c4', 372, 548 + y, lerp(400, 492, open), lerp(660, 512 + beckon, open) + y, 1.05);
        shine(g, 176, sy + 130, sy - 230, ((u - 1.6) % 3.4) / .9, 28); bird(g, 440 + Math.sin(u * .4) * 90, 240 + Math.sin(u * .9) * 18, 13, '#4a5a88', u); many(4, i => butterfly(g, 316 + Math.cos(u * .5 + i * 1.57) * 210, 380 + Math.sin(u * .8 + i * 1.57) * 110, 11 + i % 2 * 3, ['#c49ad0', C.white, '#8fb8e8', '#f2c0d0'][i], u, i)); gale(g, u, .6, { n: 5, speed: 130 });
      };
    },
  }),
  // King: he has heard both sides. The sword does not lean
  story({
    sky: ['#2f4a80', '#8aa8cc', '#e4e0dc'], bannerAt: 2.9, settleAt: 4.1, shakes: [[1.7, .5, 15]], flashes: [1.7], bursts: [[1.7, 190, 610, [C.white, C.silver, C.pale]]],
    build() {
      const seat = throne('#7a7f9c', '#c4cce4', (s, m) => { for (const [x, y] of [[m - 66, 110], [m + 66, 110], [m, 78]]) for (const d of [-1, 1]) { s.disc(x + d * 14, y - 6, 14, '#b4c0e4', 12); s.disc(x + d * 10, y + 11, 9, '#98a8d8', 8); } s.disc(m, 130, 14, C.pale); }, { w: 380, h: 640, arch: false });
      const base = piece(s => { for (const [x, k] of [[50, 1], [110, .7], [550, 1.1]]) tree(s, x, 770, k, '#3a5a58', '#5a7a70'); ground(s, [[0, 766], [600, 762]], '#7f9478'); ground(s, [[0, 816], [600, 816]], '#9a96a0'); }, 11);
      const king = sitter({ h: 460, robe: '#a8c8e8', trim: '#e8f0fa', cape: '#6a4a94', hair: '#5a4a44', beard: '#6a5a54', hat: 'crown', collar: '#c23a3a', smile: 0 });
      return (g, u) => {
        const part = go(u, 1.7, 1.8); for (const d of [-1, 1]) { stamp(g, CLOUD(), 300 + d * (130 + part * 130), 330, { s: 1.3 }); stamp(g, GREY(), 300 + d * (170 + part * 110), 250, { s: 1.3 }); stamp(g, CLOUD(), 300 + d * (190 + part * 90) + Math.sin(u * .5) * 8, 560, { s: 1.1 }); } rays(g, 300, 330, 0, `rgba(255,255,255,${.16 * part})`, 12); g.drawImage(base, 0, 0);
        const y = lerp(620, 0, go(u, .1, .9)); stamp(g, seat, 300, 846 + y, { ay: 1 }); glow(g, 300, 420 + y, 180, '#fff', .45 * part); king(g, 300, 834 + y); const drop = u < 1.7 ? lerp(-70, 0, K.ease((u - 1.35) / .35)) : 0; sword(g, 178, 500 + y + drop, { s: 1.42 }); reach(g, '#6a4a94', 242, 538 + y, 178, 706 + y + drop, 1.1); reach(g, '#6a4a94', 358, 538 + y, 420, 648 + y, 1.1);
        // when it comes down, the whole sky hears it
        if (u > 1.7) { const k = ((u - 1.7) % 5) / 1.3; if (k < 1) for (let i = 0; i < 3; i++) { const q = k - i * .13; if (q > 0) { g.strokeStyle = `rgba(255,255,255,${.7 * (1 - q)})`; g.lineWidth = 9 * (1 - q) + 1; g.beginPath(); g.ellipse(178, 470, 30 + q * 420, 60 + q * 470, 0, 0, 7); g.stroke(); } } } shine(g, 178, 640 + y, 240 + y, ((u - 2) % 3.6) / .9, 30); for (let i = 0; i < 2; i++) bird(g, 440 + i * 46 + Math.sin(u * .5 + i) * 30, 220 + i * 26, 11, '#3a4a78', u, i); butterfly(g, 440 + Math.sin(u * .7) * 60, 420 + Math.sin(u * 1.5) * 40, 12, '#b4c0e4', u, 2); gale(g, u, .5, { n: 5, speed: 150 });
      };
    },
  }),
];
