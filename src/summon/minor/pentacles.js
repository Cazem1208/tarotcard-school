// The Pentacles, suit of earth: a seed, a trade, a hard winter, and a garden that outlives whoever planted it.
import * as K from './kit';
const { C, story, piece, folk, sitter, reach, steed, throne, coin, spinCoin, stamp, ground, castle, tree, mountains, sea, drift, sparks, bird, butterfly, flower, prop, pop, on, go, many, hit, glow, rays, fill, stroke, dot, twinkle, flame, motes, clamp, lerp, rnd, PALM, GREY, COIN } = K;

const SEED = ['#8fc06a', C.pale, '#f2b45a'];
const drifting = (g, u, alpha, n = 16) => motes(g, u, { n, colours: SEED, speed: 22, sway: 30, size: 5, shape: 'petal', alpha });
const gleam = (g, x, y, u, alpha = 1, r = 60) => { if (alpha > 0) { glow(g, x, y, r * 1.6, '#fff0b0', alpha * .7); many(3, i => twinkle(g, x + Math.cos(u * 1.4 + i * 2.1) * r, y + Math.sin(u * 1.4 + i * 2.1) * r, 9 * alpha, C.white, u)); } };
const rose = (s, x, y, r, k = C.red) => { s.disc(x, y, r, k); s.disc(x - r * .2, y - r * .2, r * .62, '#e8606a'); s.disc(x - r * .1, y - r * .1, r * .28, C.wine); };
const grapes = (s, x, y, k = 1, colour = '#7a4f9a') => { for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) s.disc(x + (i - (3 - r) / 2) * 15 * k, y + r * 13 * k, 9 * k, i % 2 ? colour : '#8f62ac'); s.line([[x, y - 6 * k], [x + 4 * k, y - 20 * k]], C.forest, 5 * k); };
const vine = (s, x, y, d, k = 1) => { s.poly([[x, y], [x + d * 16 * k, y - 20 * k], [x + d * 34 * k, y - 14 * k], [x + d * 44 * k, y + 4 * k], [x + d * 28 * k, y + 20 * k], [x + d * 10 * k, y + 16 * k]], C.green); s.line([[x, y], [x + d * 34 * k, y + 1 * k]], C.forest, 3 * k); };

export const PENTACLES = [
  // Ace: a coin like a seed, held out over a garden with its gate open
  story({
    sky: ['#8fc4b4', '#dcebc4', '#fbeab8'], bannerAt: 2.8, settleAt: 4, bursts: [[1.6, 320, 340, [C.pale, C.gold, C.white, '#8fc06a']]], flashes: [1.6],
    build() {
      const far = piece(s => { mountains(s, 640, [[190, 600], [300, 556], [410, 604]], '#7fa8c0', C.white); s.poly([[270, 800], [292, 640], [318, 640], [352, 800]], '#f0dca4'); }, 6);
      const hedge = piece(s => { ground(s, [[0, 790], [600, 784]], C.green); s.poly([[0, 640], [214, 632], [214, 800], [0, 800]], C.forest); s.poly([[600, 640], [396, 632], [396, 800], [600, 800]], C.forest); s.line(many(17, i => { const a = Math.PI + i * Math.PI / 16; return [305 + Math.cos(a) * 92, 652 + Math.sin(a) * 92]; }), C.forest, 38); for (let i = 0; i < 34; i++) { const x = i % 2 ? 400 + rnd(i) * 196 : rnd(i) * 210, y = 640 + rnd(i + 5) * 140; s.disc(x, y, 14, C.green, 10); } s.poly([[236, 900], [270, 790], [350, 790], [390, 900]], '#f0dca4'); }, 12);
      const bloom = [...many(9, i => { const a = Math.PI + i * Math.PI / 8; return [305 + Math.cos(a) * 92, 652 + Math.sin(a) * 92, C.red]; }), ...many(14, i => [i % 2 ? 414 + rnd(i + 2) * 170 : 14 + rnd(i + 2) * 186, 652 + rnd(i + 11) * 120, [C.red, C.white, '#f29ab0'][i % 3]])];
      return (g, u) => {
        const lit = on(u, 1.6, .4); rays(g, 320, 330, u * .1, `rgba(255,255,255,${.16 + .16 * lit})`); drift(g, u, [[60, 200, .7, 5]]); g.drawImage(far, 0, 0); g.drawImage(hedge, 0, 0);
        bloom.forEach(([x, y, k], i) => flower(g, x, y, 11 * pop(u, 1.9 + i * .07, .45), k, C.pale, 5)); for (let i = 0; i < 6; i++) { const t = pop(u, 2.1 + i * .1, .5), x = i < 3 ? 40 + i * 66 : 420 + (i - 3) * 66; stroke(g, [[x, 856], [x, lerp(856, 800, t)]], C.green, 6); flower(g, x, lerp(856, 796, t), 12 * t, C.white, C.gold, 6); }
        const x = lerp(-420, 0, go(u, .2, 1)), y = Math.sin(u * 1.4) * 5; glow(g, 330 + x, 330 + y, 230, '#fff0b0', .4 + lit * .5); stamp(g, PALM(), 210 + x, 470 + y, { s: 1.25, sx: -1 }); const k = go(u, .9, .9); coin(g, 330 + x, 344 + y, { s: 1.6 * (1 + hit(u, 1.6, .4) * .12), sx: u < 1.8 ? Math.cos((1 - k) * 9) : Math.cos(Math.sin(u * .7) * .5) });
        if (lit) many(6, i => twinkle(g, 330 + Math.cos(u * .8 + i * 1.047) * 128, 344 + y + Math.sin(u * .8 + i * 1.047) * 128, 11, C.white, u)); many(2, i => butterfly(g, 300 + Math.sin(u * .7 + i * 3) * 200, 600 + Math.sin(u * 1.6 + i) * 40, 12, ['#f29ab0', C.white][i], u, i)); drifting(g, u, lit);
      };
    },
  }),
  // Two: keep them moving and they stay up
  story({
    sky: ['#5fa8d4', '#b4dcea', '#fbe8c0'], bannerAt: 2.7, settleAt: 3.9,
    build() {
      const floor = piece(s => ground(s, [[0, 776], [600, 770]], '#d8c49a'), 10); const ship = prop(120, 120, s => { s.poly([[10, 84], [110, 84], [92, 108], [26, 108]], C.wood); s.line([[60, 84], [60, 14]], C.brown, 5); s.poly([[65, 18], [102, 74], [65, 76]], C.cream); s.poly([[55, 24], [55, 76], [22, 72]], '#f29a6a'); });
      const lad = folk({ h: 410, robe: '#e0843c', trim: '#c23a2c', legs: '#c23a2c', hat: 'tall', hatColour: '#c23a2c', hair: C.dark, boots: '#3f8a5a', smile: 1.3 });
      const loop = t => [300 + Math.sin(t) * 176, 636 + Math.sin(t * 2) * 62];
      return (g, u) => {
        drift(g, u, [[60, 210, .8, 9], [430, 180, .6, 7]]); const swell = u * 1.6; sea(g, u * 1.4, 590, { rows: 4, gap: 46, high: 22, colours: ['#5fb0d0', '#4a9ac0', '#3a86b0', '#2f739c'], to: 780 });
        [[90, 604, .8, 0], [520, 640, 1, 2]].forEach(([x, y, s, p]) => stamp(g, ship, x + Math.sin(u * .4 + p) * 20, y + Math.sin(swell + p) * 24, { s, ay: .86, a: Math.sin(swell + p + 1) * .2 })); g.drawImage(floor, 0, 0);
        // he hops from foot to foot; the ribbon and the coins never stop
        const beat = u * 3.2, foot = Math.sin(beat), y = 824 - Math.abs(Math.cos(beat)) * 14 + lerp(560, 0, go(u, .1, .8)); lad(g, 300 + foot * 10, y, { a: foot * .055 }); const k = clamp((u - 1) / .9), t0 = u * 1.9;
        if (k > 0) { const pts = many(Math.ceil(80 * k) + 1, i => { const [x, ly] = loop(i / 80 * 6.2832 + .8); return [x, ly + Math.sin(u * 3 + i * .2) * 3]; }); stroke(g, pts, '#2f7a4a', 20); stroke(g, pts, '#6fbf7a', 11); }
        const [ax, ay] = loop(t0), [bx, by] = loop(t0 + Math.PI), t = pop(u, .9, .5); for (const [x, cy, p] of [[ax, ay, 0], [bx, by, 1]]) { glow(g, x, cy, 90, '#fff0b0', .7 * t); coin(g, x, cy, { s: .86 * t, a: t0 * 1.3 + p }); } reach(g, '#c23a2c', 252, y - 262, lerp(ax, bx, ax < bx ? 0 : 1) * .45 + 128 * .55, 640 + Math.sin(t0) * 34); reach(g, '#c23a2c', 348, y - 262, lerp(ax, bx, ax < bx ? 1 : 0) * .45 + 472 * .55, 640 - Math.sin(t0) * 34); drifting(g, u, on(u, 2) * .8, 12);
      };
    },
  }),
  // Three: a plan, a pair of hands, and someone who holds the drawing
  story({
    sky: ['#3a3548', '#6a6278', '#c4a884'], bannerAt: 3.2, settleAt: 4.5, bursts: [[2.7, 300, 260, [C.pale, C.white, C.gold]]],
    build() {
      const nave = piece(s => { ground(s, [[0, 0], [600, 0]], '#a49a94'); for (const x of [150, 450]) { s.poly([[x - 116, 760], [x - 116, 470], [x - 70, 384], [x, 340], [x + 70, 384], [x + 116, 470], [x + 116, 760]], '#3f3850'); s.line([[x - 116, 760], [x - 116, 470], [x - 70, 384], [x, 340], [x + 70, 384], [x + 116, 470], [x + 116, 760]], '#c9beb0', 15); } s.poly([[278, 760], [278, 440], [322, 440], [322, 760]], '#c9beb0'); s.poly([[264, 440], [264, 414], [336, 414], [336, 440]], '#dcd2c4'); s.poly([[300, 118], [434, 250], [396, 356], [300, 402], [204, 356], [166, 250]], '#c9beb0'); s.poly([[300, 144], [410, 254], [378, 340], [300, 376], [222, 340], [190, 254]], '#5a4f68'); ground(s, [[0, 760], [600, 756]], '#8a8088'); }, 12);
      const bench = piece(s => { s.poly([[60, 690], [250, 690], [250, 712], [60, 712]], C.wood); for (const x of [82, 226]) s.line([[x, 710], [x - 6, 800]], C.brown, 15); }, 9);
      const mason = folk({ h: 300, robe: '#4f7fb0', trim: '#e8b84a', legs: '#7a6a8a', hair: '#e0a03e', look: 1, behind: false }), monk = folk({ h: 330, robe: '#8a7a6a', trim: '#6a5a4a', hat: 'hood', hatColour: '#8a7a6a', look: -1 }), patron = folk({ h: 340, robe: '#e08a4a', trim: C.pale, hat: 'hood', hatColour: '#e08a4a', look: -1, dots: '#c2402a' });
      const mallet = prop(70, 110, s => { s.line([[35, 104], [35, 36]], C.wood, 11); s.poly([[8, 12], [62, 12], [62, 42], [8, 42]], '#8f8a9c'); }); const plan = prop(130, 100, s => { s.poly([[8, 12], [122, 6], [124, 90], [12, 94]], C.cream); s.line([[30, 76], [30, 48], [65, 24], [100, 48], [100, 76]], '#5f7fc0', 5); s.disc(65, 58, 11, '#5f7fc0'); });
      const spots = [[300, 214], [252, 300], [348, 300]], blows = [1.3, 2, 2.7];
      return (g, u) => {
        g.drawImage(nave, 0, 0); for (const [x, p] of [[34, 0], [566, 2]]) { glow(g, x, 560, 150, '#ffd98a', .5 + .1 * Math.sin(u * 7 + p)); stroke(g, [[x, 620], [x, 580]], C.brown, 12); flame(g, x, 582, .9, u, p); }
        const strike = u < 3 ? blows.reduce((q, b) => Math.max(q, u > b - .4 && u < b ? (b - u) / .4 : 0), 0) : Math.max(0, Math.sin((u - 3) * 3.1)), last = u < 3 ? Math.min(...blows.map(b => (u >= b ? u - b : 9))) : 9;
        spots.forEach(([x, y], i) => { const t = pop(u, blows[i], .5); if (t) gleam(g, x, y, u + i, on(u, blows[i], .4) * .8, 46); coin(g, x, y, { s: .82 * t }); if (u > blows[i]) sparks(g, u - blows[i], x, y, { n: 14, reach: 96 }); if (!t) K.stroke(g, K.ringPath(x, y, 44), '#8a7f9a', 4); });
        g.drawImage(bench, 0, 0); mason(g, 152, 692, { alpha: on(u, .1, .4), a: -strike * .06 }); const hx = 218, hy = 460; stroke(g, [[hx + 26, hy + 4], [hx + 60, hy - 34]], C.steel, 9); reach(g, '#4f7fb0', 182, 502, hx + 16, hy + 14, .85); g.save(); g.translate(172, 420); g.rotate(-.5 - strike * .9 + hit(last, 0, .1) * .4); stamp(g, mallet, 0, -40, { ay: .62 }); g.restore(); reach(g, '#4f7fb0', 122, 502, 170, 424, .85); if (u < 3) sparks(g, last, hx + 58, hy - 34, { n: 10, reach: 60, life: .35 });
        many(6, i => { const k = (u * .8 + i / 6) % 1; if (u > 1.3) dot(g, hx + 56 + (rnd(i) - .5) * 40, hy - 30 + k * 220, 3.4, '#dcd2c4'); }); const come = go(u, .4, .9), nod = Math.sin(u * 1.9) * .025; monk(g, lerp(760, 382, come), 822, { a: nod }); patron(g, lerp(860, 492, come), 834, { a: -nod }); if (come > .95) { stamp(g, plan, 428, 640 + Math.sin(u * 1.5) * 3, { a: -.06, s: 1.05 }); reach(g, '#e08a4a', 456, 624, 462, 676, .8); reach(g, '#8a7a6a', 412, 620, 394, 664, .8); }
        motes(g, u, { n: 20, colours: [C.pale, '#fff6d8'], speed: 8, sway: 16, size: 3.4, alpha: on(u, 2.6) });
      };
    },
  }),
  // Four: if he lets go of one, he might lose it. So he cannot move
  story({
    sky: ['#7a86a8', '#c4c4cc', '#e4d4bc'], bannerAt: 2.9, settleAt: 4.1, shakes: [[1.9, .3, 11]],
    build() {
      const city = piece(s => { const p = (x, y, w, h, k, r) => { s.poly([[x, y], [x, y - h], [x + w, y - h], [x + w, y]], k); s.poly([[x - 5, y - h], [x + w / 2, y - h - 32], [x + w + 5, y - h]], r); s.poly([[x + w * .35, y - h + 40], [x + w * .35, y - h + 18], [x + w * .65, y - h + 18], [x + w * .65, y - h + 40]], C.pale); }; [[6, 70, 150], [84, 54, 210], [146, 60, 126], [398, 58, 160], [462, 52, 230], [520, 76, 140]].forEach(([x, w, h], i) => p(x, 730, w, h, ['#9a94a8', '#8a84a0', '#a8a0ac'][i % 3], [C.red, '#5f6fa0', '#c2702f'][i % 3])); ground(s, [[0, 726], [600, 722]], '#a49a8c'); s.poly([[186, 760], [414, 760], [424, 840], [176, 840]], '#7a7480'); s.line([[186, 762], [414, 762]], '#a8a0ac', 9); }, 11);
      const miser = sitter({ h: 430, robe: '#a8323a', trim: C.dark, cape: '#33293c', hat: 'crown', hair: C.dark, eyes: 'none', smile: -.7, belt: '#33293c', collar: '#33293c' });
      return (g, u) => {
        drift(g, u, [[70, 210, .8, 7], [420, 240, .7, 6]], GREY()); g.drawImage(city, 0, 0); const y = lerp(520, 0, go(u, .1, .7)), grip = go(u, 1.6, .3), nervous = Math.sin(u * 22) * .8 * grip; miser(g, 300 + nervous, 800 + y);
        for (const [x, at] of [[246, 1], [354, 1.2]]) spinCoin(g, x, 822, u, at, .78, {}); const top = u < 1.9 ? lerp(-140, 0, K.ease((u - 1.5) / .4)) : 0; if (u > 1.4) coin(g, 300 + nervous + Math.sin(u * 1.4) * 2, 296 + top, { s: .74, a: Math.sin(u * 1.4) * .07 }); spinCoin(g, 300 + nervous, 604, u, .7, 1.12, {}); reach(g, '#a8323a', 240 + nervous, 536 + y, lerp(212, 336, grip) + nervous, lerp(650, 646, grip), 1.25); reach(g, '#a8323a', 360 + nervous, 536 + y, lerp(388, 264, grip) + nervous, lerp(650, 578, grip), 1.25);
        // eyes: left, right, left. Someone might be looking
        const look = Math.sign(Math.sin(u * 1.6)) * Math.min(1, Math.abs(Math.sin(u * 1.6)) * 4) * 8, ey = 435 + y; for (const d of [-1, 1]) { dot(g, 300 + d * 19 + look + nervous, ey, 7, C.dark, 8); stroke(g, [[300 + d * 9 + nervous, ey - 13], [300 + d * 30 + nervous, ey - 20]], C.dark, 5); } many(4, i => { const k = (u * .5 + i / 4) % 1; twinkle(g, [300, 300, 246, 354][i] + 30, [296, 580, 800, 800][i], 15 * Math.sin(k * 3.14) * on(u, 2), C.white, u); });
        // a coin rolls past and he cannot pick it up
        const r = ((u - 4) % 7) / 3.4; if (u > 4 && r < 1) coin(g, lerp(-60, 660, r), 856, { s: .4, a: r * 14 });
      };
    },
  }),
  // Five: there is a warm window. They have not looked up
  story({
    sky: ['#0f1530', '#26305a', '#56608c'], bannerAt: 3.2, settleAt: 4.7,
    build() {
      const wall = piece(s => { ground(s, [[0, 0], [600, 0]], '#39405f'); for (let y = 40; y < 720; y += 58) { s.line([[0, y], [600, y]], '#313754', 4); for (let x = ((y / 58) | 0) % 2 * 48; x < 600; x += 96) s.line([[x, y], [x, y + 58]], '#313754', 4); } }, 0);
      const frame = piece(s => { s.poly([[140, 520], [140, 240], [300, 130], [460, 240], [460, 520]], '#2a2f4a'); s.poly([[126, 520], [474, 520], [480, 544], [120, 544]], '#565f88'); }, 10);
      const snow = piece(s => { ground(s, [[0, 730], [160, 708], [340, 726], [600, 702]], '#e8eefa'); ground(s, [[0, 800], [600, 790]], '#f8faff'); s.disc(300, 540, 180, '#f8faff', 12); }, 10);
      const she = folk({ h: 300, robe: '#8a6a4a', trim: '#6a4f38', hat: 'hood', hatColour: '#a8603a', smile: -.8, eyes: 'closed', look: 1 }), he = folk({ h: 280, robe: '#5f86a8', trim: '#4a6a88', legs: '#8a7a5a', hat: 'band', hatColour: C.white, hair: C.dark, smile: -.8, look: 1 });
      const at = [[300, 226], [240, 318], [360, 318], [240, 424], [360, 424]];
      return (g, u) => {
        g.drawImage(wall, 0, 0); g.drawImage(frame, 0, 0); const warm = .8 + .1 * Math.sin(u * 2.3) + .05 * Math.sin(u * 7); const q = g.createLinearGradient(0, 150, 0, 520); q.addColorStop(0, '#e8783a'); q.addColorStop(1, '#f7c85a'); fill(g, [[156, 508], [156, 248], [300, 148], [444, 248], [444, 508]], q);
        for (const p of [[[300, 148], [300, 508]], [[156, 370], [444, 370]], [[156, 262], [444, 262]]]) stroke(g, p, '#2a2f4a', 7); for (const [x, y, k] of [[186, 440, '#5fa85a'], [414, 440, '#5fa85a'], [186, 300, '#c23a4a'], [414, 300, '#c23a4a']]) flower(g, x, y, 12, k, C.pale, 5); at.forEach(([x, y], i) => { const t = pop(u, .4 + i * .18, .5); glow(g, x, y, 84, '#fff0b0', t * warm * .8); coin(g, x, y, { s: .66 * t }); });
        glow(g, 300, 360, 420, '#ffb85a', .34 * warm); fill(g, [[170, 520], [430, 520], [560, 900], [40, 900]], `rgba(255,206,120,${.15 * warm})`); g.drawImage(snow, 0, 0); fill(g, [[150, 740], [450, 740], [560, 900], [40, 900]], `rgba(255,206,120,${.34 * warm})`);
        // they lean into the wind and hold on to each other; near the light they slow down
        const t = go(u, .4, 6), step = Math.sin(u * 2.6), hx = lerp(-190, 206, t), sx = lerp(-60, 350, t); for (let i = 0; i < 9; i++) { const fx = 30 + i * 40; if (fx < hx - 20) dot(g, fx, 836 + (i % 2) * 9, 9, 'rgba(120,136,180,.45)', 4); } he(g, hx, 832 - Math.abs(step) * 5, { a: .1 + step * .03 }); stroke(g, [[hx + 62, 676], [hx + 74 + step * 12, 834]], C.wood, 9); reach(g, '#5f86a8', hx + 52, 656, hx + 64, 704, .8); she(g, sx, 838 - Math.abs(Math.cos(u * 2.6)) * 5, { a: .12 - step * .02 }); reach(g, '#8a6a4a', sx - 26, 650, hx + 96, 690, .8);
        many(2, i => { const k = (u * .55 + i * .5) % 1, x = [hx, sx][i]; dot(g, x + 46 + k * 46, 590 - k * 20, 6 + 14 * k, `rgba(240,244,255,${.5 * (1 - k)})`); }); motes(g, u, { n: 70, colours: [C.white, '#dfe9ff'], speed: 120, sway: 50, size: 5, top: 60, bottom: 850 }); K.wind(g, u, { n: 5, speed: 340, colour: 'rgba(240,246,255,.4)' });
      };
    },
  }),
  // Six: he weighs it first, then he gives. Today he is the one who can
  story({
    sky: ['#8fb4cc', '#dce4d4', '#f7e0b0'], bannerAt: 2.9, settleAt: 4.2,
    build() {
      const land = piece(s => { ground(s, [[0, 690], [600, 684]], '#a8b87a'); for (const x of [50, 560]) tree(s, x, 700, .8); castle(s, 470, 690, .6, '#d8ccb4'); ground(s, [[0, 760], [600, 754]], '#c9b490'); }, 10);
      const rich = folk({ h: 430, robe: '#c2503a', trim: '#7fa8d0', hat: 'turban', hatColour: '#8a3a5a', hair: C.dark, belt: C.gold, collar: '#e8d4b0' }), poor = [sitter({ h: 250, robe: '#e3c468', trim: '#b89a48', hair: '#c8a878', look: 1, boots: C.skin }), sitter({ h: 250, robe: '#6f9ac8', trim: '#4f7aa8', hair: '#c8642c', look: -1, boots: C.skin })];
      const at = [[84, 206], [300, 176], [516, 206], [70, 330], [530, 330], [92, 450]];
      return (g, u) => {
        drift(g, u, [[190, 270, .6, 5]]); g.drawImage(land, 0, 0); at.forEach(([x, y], i) => { const t = on(u, .3 + i * .16, .4), by = y + Math.sin(u * 1.5 + i) * 5; glow(g, x, by, 78, '#fff0b0', t * .5); spinCoin(g, x, by, u, .3 + i * .16, .72, {}); });
        const y = lerp(1300, 832, go(u, .1, .8)), tip = Math.sin(u * 1.5) * .13 * Math.exp(-Math.max(0, u - 2) * .25) + Math.sin(u * 1.1) * .02; rich(g, 300, y); poor.forEach((p, i) => p(g, i ? 478 : 122, 846, { alpha: on(u, .7 + i * .2, .4) })); reach(g, '#e3c468', 152, 704, 208, 660 + Math.sin(u * 2) * 3, .85); reach(g, '#e3c468', 100, 704, 186, 676 + Math.sin(u * 2) * 3, .85); reach(g, '#6f9ac8', 448, 704, 402, 664 + Math.sin(u * 2 + 1) * 3, .85);
        const sx = 432, sy = 520 + y - 832; g.save(); g.translate(sx, sy); stroke(g, [[0, -16], [0, 8]], C.gold, 6); g.rotate(tip); stroke(g, [[-48, 8], [48, 8]], C.gold, 7); for (const d of [-1, 1]) { g.save(); g.translate(d * 48, 8); g.rotate(-tip); stroke(g, [[-17, 52], [0, 0], [17, 52]], C.gold, 3); fill(g, [[-24, 52], [24, 52], [13, 68], [-13, 68]], C.gold); g.restore(); } g.restore(); reach(g, '#c2503a', 350, y - 274, sx, sy - 12); reach(g, '#c2503a', 250, y - 274, 212, y - 236 + Math.sin(u * 2) * 5);
        if (u > 1.8) many(5, i => { const k = ((u - 1.8) * .62 + i / 5) % 1; coin(g, 206 - Math.sin(k * 3) * 9 + (i % 3 - 1) * 7, lerp(y - 220, 664, k * k), { s: .2, sx: Math.cos(k * 14) }); if (k > .92) twinkle(g, 200, 660, 16, C.white, u); }); drifting(g, u, on(u, 2) * .7, 12);
      };
    },
  }),
  // Seven: it is growing. Slowly. He leans on the hoe and counts again
  story({
    sky: ['#8fc0d8', '#d4e4c4', '#f7e4a8'], bannerAt: 3.1, settleAt: 4.5,
    build() {
      const land = piece(s => { mountains(s, 650, [[110, 616], [260, 640], [440, 606], [540, 636]], '#9a94b8'); ground(s, [[0, 720], [600, 712]], '#8a6a3f'); for (let i = 0; i < 6; i++) s.line([[i * 110 - 30, 900], [i * 84 + 60, 720]], '#7a5a34', 9); }, 11);
      const bush = piece(s => { s.line([[160, 830], [150, 640], [172, 450]], C.forest, 15); for (let i = 0; i < 34; i++) vine(s, 86 + rnd(i) * 150, 420 + rnd(i + 7) * 390, i % 2 ? 1 : -1, .8 + rnd(i + 3) * .5); }, 11);
      const man = folk({ h: 440, robe: '#e0903c', trim: C.brown, legs: '#5f8fc0', hair: C.dark, look: -1, eyes: 'closed', smile: .1, collar: '#c26a2c' });
      const at = [[172, 420], [96, 510], [214, 530], [130, 616], [236, 654], [92, 716], [190, 764]];
      return (g, u) => {
        // days go by overhead while he stands there
        const day = u * .22, sx = lerp(-60, 660, (day + .35) % 1), sy = 330 - Math.sin(((day + .35) % 1) * 3.14) * 150; glow(g, sx, sy, 170, '#fff3b0'); dot(g, sx, sy, 44, C.pale); drift(g, u, [[90, 250, .8, 26], [420, 290, .6, 20]]); g.drawImage(land, 0, 0); const grow = K.back(clamp((u - .2) / 1.4)); g.save(); g.translate(160, 830); g.scale(lerp(.3, 1, grow), grow || .001); g.rotate(Math.sin(u * 1.2) * .012); g.translate(-160, -830); g.drawImage(bush, 0, 0); g.restore();
        at.forEach(([x, y], i) => { const born = 1.3 + i * .24, ripe = .72 + Math.min(.12, Math.max(0, u - born) * .012), t = pop(u, born, .6); glow(g, x, y, 70, '#fff0b0', t * (.35 + .3 * Math.max(0, Math.sin(u * 1.4 - i * .8)))); coin(g, x, y, { s: ripe * t, a: Math.sin(u * 1.2 + i) * .07 }); });
        const y = lerp(1300, 842, go(u, .1, .8)), sigh = Math.sin(u * 1.1) * 3; stroke(g, [[388, y - 236 + sigh], [370, y - 4]], C.wood, 14); fill(g, [[340, y - 16], [384, y - 10], [382, y + 8], [326, y + 4]], C.steel); man(g, 456, y, { a: -.05 + sigh * .001 }); reach(g, '#5f8fc0', 408, y - 278 + sigh, 392, y - 222 + sigh); reach(g, '#5f8fc0', 494, y - 274 + sigh, 396, y - 238 + sigh); const k = (u * .3) % 1; if (u > 2.5) dot(g, 396 - k * 40, y - 330 - k * 30, 5 + k * 14, `rgba(255,255,255,${.45 * (1 - k)})`); butterfly(g, 250 + Math.sin(u * .8) * 70, 400 + Math.sin(u * 1.7) * 40, 12, '#f29ab0', u); drifting(g, u, on(u, 2) * .7, 12);
      };
    },
  }),
  // Eight: again. And again. And each one a little better
  story({
    sky: ['#b8a48a', '#e4d4b4', '#f7ead0'], bannerAt: 3.1, settleAt: 4.4,
    build() {
      const shop = piece(s => { ground(s, [[0, 700], [600, 694]], '#c9a870'); castle(s, 74, 694, .62, '#d8ccb4'); s.poly([[440, 0], [520, 0], [526, 820], [434, 820]], C.brown); s.line([[458, 0], [452, 820]], '#8a5a34', 6); s.poly([[70, 734], [330, 734], [330, 760], [70, 760]], C.wood); for (const x of [96, 306]) s.line([[x, 758], [x - 5, 836]], C.brown, 17); s.poly([[262, 690], [414, 690], [414, 712], [262, 712]], '#7a4a2a'); for (const x of [282, 396]) s.line([[x, 710], [x, 830]], C.brown, 15); }, 12);
      const smith = folk({ h: 370, robe: '#4f86b8', trim: '#33293c', legs: '#c23a2c', hair: C.dark, look: 1, belt: '#33293c', smile: .5 });
      const mallet = prop(74, 120, s => { s.line([[37, 114], [37, 40]], C.wood, 12); s.poly([[8, 12], [66, 12], [66, 46], [8, 46]], '#8f94a8'); s.poly([[8, 12], [66, 12], [66, 22], [8, 22]], '#c4c8d4'); });
      const hang = many(6, i => [480, 176 + i * 108]), TAP = .56;
      return (g, u) => {
        rays(g, 60, 160, u * .04, 'rgba(255,255,240,.18)', 12, 1000); g.drawImage(shop, 0, 0); const beat = Math.max(0, u - .6), n = Math.floor(beat / TAP), p = beat % TAP / TAP, raise = p < .75 ? Math.sin(p / .75 * Math.PI) : 0;
        hang.forEach(([x, y], i) => { const at = .6 + (i + 1) * TAP * .86, t = go(u, at, .4); if (u > at) { coin(g, lerp(338, x, t), lerp(664, y, t) - Math.sin(t * 3.14) * 90, { s: lerp(.6, .86, t), a: (1 - t) * 7 }); if (t >= 1) { const sheen = (u * .8 - i * .24) % 3; if (sheen > 0 && sheen < 1) twinkle(g, x - 22 + sheen * 44, y - 20 + sheen * 30, 22 * Math.sin(sheen * 3.14), C.white, u); } } });
        smith(g, 176, 836, { alpha: on(u, .05, .4), a: .06 + raise * -.04 }); fill(g, [[132, 650], [222, 650], [240, 782], [116, 782]], '#33293c'); glow(g, 338, 668, 90, '#ffd98a', .5 + .4 * hit(p, 0, .4)); g.save(); g.translate(338, 678); g.scale(1, .38); coin(g, 0, 0, { s: .92 }); g.restore(); stroke(g, [[320, 602], [334, 664]], C.steel, 10); reach(g, '#4f86b8', 214, 602, 312, 612, .95); g.save(); g.translate(262, 566); g.rotate(.95 - raise * 1.25); stamp(g, mallet, 0, -46, { ay: .62 }); g.restore(); reach(g, '#4f86b8', 146, 606, 262, 572 - raise * 26, .95);
        if (u > .6 && n > 0) sparks(g, p * TAP, 338, 664, { n: 11, reach: 74, life: .32 }); coin(g, 60, 838, { s: .66, a: .3, sy: .5 }); many(9, i => dot(g, 270 + rnd(i) * 150, 836 + rnd(i + 3) * 14, 4 + rnd(i) * 3, '#e8d4a8')); motes(g, u, { n: 22, colours: ['#fff6d8', C.pale], speed: 9, sway: 18, size: 3.4 });
      };
    },
  }),
  // Nine: her garden, her bird, her own two feet
  story({
    sky: ['#f2b84a', '#fbdc7c', '#fbf0c4'], bannerAt: 2.9, settleAt: 4.2, bursts: [[2.4, 300, 420, [C.pale, C.white, '#8f62ac', '#8fc06a']]],
    build() {
      const yard = piece(s => { mountains(s, 600, [[130, 560], [300, 590], [470, 552]], '#a88ac0'); for (const x of [46, 556]) { s.line([[x, 640], [x, 420]], C.brown, 12); s.disc(x, 390, 44, C.forest, 66); s.disc(x - 10, 366, 18, C.green); } castle(s, 450, 600, .5, '#e8d8bc'); s.poly([[0, 610], [250, 620], [250, 830], [0, 830]], C.forest); s.poly([[600, 610], [350, 620], [350, 830], [600, 830]], C.forest); for (let i = 0; i < 30; i++) { const l = i % 2; vine(s, l ? 370 + rnd(i) * 200 : 20 + rnd(i) * 200, 630 + rnd(i + 5) * 180, l ? 1 : -1, .7); } ground(s, [[0, 816], [600, 812]], '#d8b86a'); }, 11);
      const bunches = prop(80, 90, s => grapes(s, 40, 26, 1.1));
      const lady = folk({ h: 460, robe: '#f7dc86', trim: '#e8a04a', cape: '#c2542c', hair: '#a8582c', hat: 'cap', hatColour: C.red, dots: '#d84a3a', look: 1, boots: '#f7dc86' });
      const falcon = prop(120, 120, s => { s.disc(60, 70, 21, '#7a5a44', 34); s.disc(60, 34, 19, '#7a5a44'); s.poly([[46, 26], [50, 10], [70, 8], [76, 28]], C.red); s.line([[62, 10], [66, 0]], C.pale, 4); s.poly([[76, 34], [90, 40], [76, 44]], C.gold); s.poly([[50, 98], [70, 98], [66, 118], [54, 118]], '#5a4030'); s.disc(60, 76, 11, '#d8bd94', 20); });
      const at = [[70, 670], [150, 650], [60, 760], [146, 742], [206, 700], [412, 690], [496, 660], [456, 764], [544, 750]];
      return (g, u) => {
        rays(g, 300, 330, u * .07, 'rgba(255,255,255,.2)'); g.drawImage(yard, 0, 0); at.forEach(([x, y], i) => { const t = on(u, .5 + i * .14, .4); glow(g, x, y, 60, '#fff0b0', t * (.3 + .4 * Math.max(0, Math.sin(u * 1.6 - i * .7)))); spinCoin(g, x, y, u, .5 + i * .14, .66, {}); }); [[24, 640], [112, 706], [222, 780], [380, 640], [560, 690], [500, 716]].forEach(([x, y], i) => stamp(g, bunches, x, y, { s: pop(u, 1.4 + i * .1, .5) * .9, ay: .1, a: Math.sin(u * 1.3 + i) * .08 }));
        const y = lerp(1320, 844, go(u, .1, .9)), sway = Math.sin(u * 1.1) * .012; lady(g, 292, y, { a: sway }); reach(g, '#c2542c', 240, y - 292, 206, y - 170); const land = go(u, 1.5, .9), hx = 420, hy = y - 344, fx = lerp(740, hx + 8, land), fy = lerp(120, hy - 48, land), flap = land < 1 ? Math.sin(u * 22) : Math.max(0, Math.sin(u * .9 - 1) - .75) * 4 * Math.sin(u * 18); reach(g, '#c2542c', 346, y - 292, hx, hy + 6); dot(g, hx, hy + 4, 18, '#e8b84a', 15);
        // the falcon comes back to her glove by its own choice
        for (const d of [-1, 1]) if (land < 1 || Math.abs(flap) > .05) fill(g, [[fx + d * 10, fy - 6], [fx + d * 84, fy - 30 - flap * 46], [fx + d * 62, fy + 8 - flap * 14], [fx + d * 14, fy + 24]], '#8f6a50'); stamp(g, falcon, fx, fy, { s: .98 }); const crawl = (u * 7) % 700; stroke(g, [[crawl - 60, 850], [crawl - 22, 850]], '#a87a4a', 9); dot(g, crawl - 44, 840, 13, '#c9945a'); dot(g, crawl - 44, 840, 6, '#a87a4a'); stroke(g, [[crawl - 22, 848], [crawl - 16, 836]], '#a87a4a', 3); drifting(g, u, on(u, 2.3));
      };
    },
  }),
  // Ten: three generations under one arch, and the dogs know everybody
  story({
    sky: ['#6fb4dc', '#c8e4ec', '#f7e8c0'], bannerAt: 3.4, settleAt: 4.8, bursts: [[2.9, 300, 440, [C.pale, C.gold, C.white, '#8fc06a']]],
    build() {
      const town = piece(s => { s.poly([[330, 640], [330, 430], [396, 430], [396, 640]], '#d8bd94'); s.poly([[322, 434], [363, 384], [404, 434]], C.red); s.poly([[196, 640], [196, 520], [330, 520], [330, 640]], '#e6d0a4'); s.poly([[184, 524], [262, 470], [342, 524]], '#c2603a'); for (const [x, y] of [[230, 570], [284, 570], [363, 480], [363, 550]]) s.poly([[x - 10, y + 16], [x - 10, y - 12], [x + 10, y - 12], [x + 10, y + 16]], C.brown); for (const x of [180, 440]) tree(s, x, 660, .8); ground(s, [[0, 650], [600, 646]], '#8fb46a'); }, 8);
      const arch = piece((s, c) => { s.poly([[0, 0], [600, 0], [600, 900], [0, 900]], '#a49a90'); c.globalCompositeOperation = 'destination-out'; s.poly(many(21, i => { const a = Math.PI + i * Math.PI / 20; return [300 + Math.cos(a) * 196, 420 + Math.sin(a) * 216]; }).concat([[496, 780], [104, 780]]), '#000'); c.globalCompositeOperation = 'source-over'; s.line(many(21, i => { const a = Math.PI + i * Math.PI / 20; return [300 + Math.cos(a) * 204, 420 + Math.sin(a) * 224]; }), '#c4bab0', 16); for (const x of [98, 502]) s.line([[x, 420], [x, 780]], '#c4bab0', 16); for (let y = 200; y < 780; y += 70) for (const x of [0, 516]) s.line([[x, y], [x + 84, y]], '#8a8078', 4); s.poly([[0, 780], [600, 776], [600, 900], [0, 900]], '#b8a888'); }, 14);
      const elder = sitter({ h: 330, robe: '#7a4f8a', trim: C.gold, cape: '#5a7a4a', hair: C.white, beard: C.white, look: 1, dots: '#c9a24a' }), he = folk({ h: 300, robe: '#3f6fa8', trim: C.pale, hair: C.dark, look: 1 }), she = folk({ h: 290, robe: '#c23a3a', trim: C.pale, hair: '#c8862f', long: true, look: -1, hat: 'wreath', hatColour: C.white }), child = folk({ h: 180, robe: '#5fa0c8', trim: C.white, hair: '#8a4a2a', look: -1, legs: '#e8b84a' });
      const dog = prop(150, 130, s => { s.disc(78, 74, 40, C.white, 24); s.disc(30, 48, 21, C.white, 17); s.disc(12, 54, 9, C.white, 7); s.poly([[36, 34], [52, 32], [50, 62]], C.stone); s.disc(26, 44, 3, C.dark); s.disc(6, 52, 4, C.dark); for (const x of [52, 66, 96, 108]) s.line([[x, 88], [x, 122]], C.white, 11); });
      const tree10 = [[300, 170], [190, 230], [410, 230], [140, 340], [460, 340], [300, 300], [150, 480], [450, 480], [300, 424], [300, 540]];
      return (g, u) => {
        drift(g, u, [[200, 300, .6, 5], [420, 340, .5, 4]]); g.drawImage(town, 0, 0); const come = go(u, 1.2, .8); he(g, lerp(560, 336, come), 782); she(g, lerp(660, 432, come), 784); reach(g, '#3f6fa8', lerp(560, 336, come) + 34, 594, lerp(660, 432, come) - 20, 636, .8); g.drawImage(arch, 0, 0);
        // the coins fall into the old pattern readers call the Tree of Life
        const link = on(u, 2.5, 1.2); g.save(); g.globalAlpha *= link * .7; for (const [a, b] of [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 5], [4, 5], [1, 5], [2, 5], [5, 6], [5, 7], [3, 6], [4, 7], [6, 8], [7, 8], [8, 9], [5, 8]]) stroke(g, [tree10[a], tree10[b]], '#fff0b0', 5); g.restore(); tree10.forEach(([x, y], i) => { const t = on(u, .4 + i * .18, .4), wave = Math.max(0, Math.sin(u * 1.8 - i * .5)) * link; glow(g, x, y, 66, '#fff0b0', t * (.35 + wave * .5)); spinCoin(g, x, y, u, .4 + i * .18, .6 + wave * .04, {}); });
        elder(g, 112, 842, { alpha: on(u, .3, .4) }); child(g, 244, 846, { alpha: on(u, 1.6, .4), a: Math.sin(u * 3) * .02 }); const wag = Math.sin(u * 13) * 9, trot = go(u, 1.7, 1), dx = lerp(720, 0, trot); for (const [x, y, s, p] of [[356 + dx, 846, 1, 0], [480 + dx * 1.3, 852, .86, 2]]) { stroke(g, [[x + 40 * s, y - 62 * s], [x + 66 * s, y - 92 * s + wag * (p ? -1 : 1)]], C.white, 9 * s); stamp(g, dog, x, y - Math.abs(Math.sin(u * 9 + p)) * 9 * (1 - trot), { s, ay: .95 }); } reach(g, '#5fa0c8', 262, 738, 304 + Math.sin(u * 4) * 5, 758, .6); reach(g, '#7a4f8a', 152, 694, 214, 716, .85); drifting(g, u, on(u, 2.8));
      };
    },
  }),
  // Page: he found one. He is going to find out everything about it
  story({
    sky: ['#f2c04a', '#fbdf82', '#f4f0c8'], bannerAt: 2.7, settleAt: 3.9, bursts: [[1.9, 396, 360, [C.pale, C.white, C.gold]]],
    build() {
      const field = piece(s => { mountains(s, 660, [[430, 576], [500, 640], [560, 600]], '#7fa0c8', C.white); ground(s, [[0, 690], [600, 676]], '#8fbf62'); for (const x of [50, 116, 180]) tree(s, x, 700, .75); s.poly([[300, 760], [600, 726], [600, 760], [330, 784]], '#a8784a'); s.poly([[330, 784], [600, 760], [600, 792], [350, 804]], '#8a5f38'); ground(s, [[0, 800], [600, 800]], '#6fa552'); }, 11);
      const kid = folk({ h: 430, robe: '#5f9a5a', trim: '#c9943c', legs: C.skin, hat: 'scarf', hatColour: '#c2302c', hair: C.dark, look: 1, boots: '#a8703f', collar: '#c2302c' });
      const wild = many(16, i => [30 + rnd(i + 3) * 540, 812 + rnd(i + 8) * 40, [C.red, C.white, '#f29ab0', '#5f8fd8', C.pale][i % 5]]);
      return (g, u) => {
        rays(g, 396, 340, u * .09, 'rgba(255,255,255,.22)'); drift(g, u, [[90, 230, .7, 6]]); g.drawImage(field, 0, 0); const y = lerp(1300, 834, go(u, .1, .8)), lift = pop(u, 1.4, .6), cx = 398, cy = lerp(y - 210, y - 474, lift) + Math.sin(u * 1.5) * 6; kid(g, 250, y, { a: Math.sin(u * 1.5) * .012 }); gleam(g, cx, cy, u, on(u, 1.8), 92); coin(g, cx, cy, { s: 1.12, sx: Math.cos(u * .9) * .28 + .72 * Math.sign(Math.cos(u * .9) + 1.01) }); reach(g, '#5f9a5a', 298, y - 272, cx - 22, cy + 66); reach(g, '#5f9a5a', 214, y - 272, cx - 44, cy + 58);
        // whatever the light touches starts to come up
        wild.forEach(([x, fy, k], i) => { const t = pop(u, 2 + i * .1, .5); stroke(g, [[x, fy + 26], [x + Math.sin(u * 1.4 + i) * 3, lerp(fy + 26, fy, t)]], '#4a8a4a', 5); flower(g, x + Math.sin(u * 1.4 + i) * 3, lerp(fy + 26, fy, t), 9 * t, k, C.gold, 5); }); many(7, i => { const t = pop(u, 2.4 + i * .12, .5), x = 350 + i * 38; fill(g, [[x, 780 - i * 2], [x - 11 * t, 780 - i * 2 - 22 * t], [x, 780 - i * 2 - 13 * t], [x + 11 * t, 780 - i * 2 - 24 * t]], '#8fd06a'); }); butterfly(g, 150 + Math.sin(u * .8) * 80, 460 + Math.sin(u * 1.7) * 46, 13, C.white, u); drifting(g, u, on(u, 1.8));
      };
    },
  }),
  // Knight: slow. Still. And the only one who always arrives
  story({
    sky: ['#e0a03c', '#f7cf72', '#f4e8bc'], bannerAt: 3, settleAt: 4.3,
    build() {
      const land = piece(s => { ground(s, [[0, 660], [160, 636], [380, 654], [600, 626]], '#a88a5a'); for (const x of [60, 120, 540]) tree(s, x, 660, .7); ground(s, [[0, 716], [600, 706]], '#a8683f'); for (let i = 0; i < 9; i++) s.line([[i * 96 - 120, 900], [i * 62 + 40, 716]], '#8a5030', 11); ground(s, [[0, 822], [600, 818]], '#7a9a4a'); }, 11);
      const horse = steed({ coat: '#2a2430', mane: '#171219', rein: '#c23a2c', cloth: '#7a3a2a' }), rider = folk({ h: 310, robe: C.steel, trim: '#c23a2c', legs: C.silver, cape: '#7a3a2a', hat: 'helmet', hatColour: '#4f8a4a', look: -1, boots: C.steel, smile: 0 });
      return (g, u) => {
        // the sky hurries, the birds hurry. He does not
        glow(g, 470, 260, 190, '#fff3b0', .9); dot(g, 470, 260, 46, '#fff3c4'); drift(g, u, [[60, 200, .9, 46], [300, 270, .7, 38], [500, 190, .8, 54]]); for (let i = 0; i < 4; i++) bird(g, 640 - ((u * 90 + i * 70) % 800), 330 + (i % 2) * 22, 9, '#5a4030', u, i); g.drawImage(land, 0, 0); many(11, i => { const t = pop(u, 2.2 + i * .14, .5), x = 40 + i * 52, y = 790 - (i % 3) * 22; for (const d of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(d * .6 + Math.sin(u + i) * .06); dot(g, 0, -11 * t, 6 * t, '#8fd06a', 13 * t); g.restore(); } });
        const come = K.smooth((u - .1) / 2.6), x = lerp(880, 334, come), walking = come < 1 ? 1 : 0; if (u < 3.4) many(4, i => { const k = (u * 1.1 + i / 4) % 1; dot(g, x - 60 + i * 50, 838 - k * 14, 6 + 12 * k, `rgba(200,150,100,${.5 * (1 - k) * walking})`); });
        horse(g, x, 836, u, { s: 1.16, swing: .17 * walking, pace: 3.4, lift: Math.abs(Math.sin(u * 3.4)) * 5 * walking, a: walking ? 0 : Math.sin(u * 1.1) * .004 }, gg => { gg.save(); gg.translate(0, -214); rider(gg, 0, 46); const cx = -120, cy = -158; gleam(gg, cx, cy, u, on(u, 2.6), 62); coin(gg, cx, cy, { s: .8 }); reach(gg, C.steel, -28, -152, cx + 14, cy + 44, .85); reach(gg, C.steel, 32, -150, -24, -70, .8); gg.restore(); }); const puff = (u * .45) % 1; if (!walking) dot(g, x - 250 - puff * 40, 530 + puff * 16, 5 + puff * 15, `rgba(255,255,255,${.5 * (1 - puff)})`); drifting(g, u, on(u, 2.8) * .7, 12);
      };
    },
  }),
  // Queen: sit down, eat something, tell her about it
  story({
    sky: ['#e8b04a', '#f7d880', '#e4eec0'], bannerAt: 2.8, settleAt: 4.1, bursts: [[2, 300, 610, [C.pale, C.gold, C.white, '#f29ab0']]],
    build() {
      const seat = throne('#8a7a94', '#c9a24a', (s, m) => { for (const [x, y] of [[m - 58, 134], [m + 58, 134], [m, 92]]) { s.disc(x, y, 21, '#c23a3a'); s.disc(x, y - 18, 7, C.forest, 9); s.disc(x - 6, y - 6, 6, '#f29a8a'); } }, { w: 350, h: 560 });
      const land = piece(s => { mountains(s, 640, [[70, 560], [170, 616], [480, 580], [560, 620]], '#7fa0c0', C.white); ground(s, [[0, 690], [600, 684]], '#7fae5a'); ground(s, [[0, 806], [600, 800]], '#5f9048'); for (let i = 0; i < 24; i++) { const x = rnd(i) * 600, y = 822 + rnd(i + 4) * 30; s.line([[x, y], [x + 5, y - 15]], '#8fc06a', 4); } }, 11);
      const bower = piece(s => { const p = many(27, i => { const a = Math.PI * (.93 + i * .0438); return [300 + Math.cos(a) * 270, 440 + Math.sin(a) * 300]; }); s.line(p, C.forest, 24); p.forEach(([x, y], i) => { for (const d of [-1, 1]) s.disc(x + d * 17, y + (i % 3 - 1) * 13, 20, i % 2 ? C.green : C.forest, 14); }); p.forEach(([x, y], i) => { if (i % 3 === 1) rose(s, x + (i % 2 ? 9 : -9), y + 6, 16, i % 2 ? C.red : '#d8506a'); }); }, 11);
      const queen = sitter({ h: 440, robe: '#c23a3a', trim: C.gold, cape: '#4f8a4a', hair: C.dark, long: true, hat: 'crown', collar: C.white, eyes: 'closed', smile: 1 });
      const bunny = prop(110, 110, s => { s.disc(54, 78, 34, '#b8865a', 25); s.disc(28, 54, 19, '#b8865a', 17); for (const x of [26, 40]) s.poly([[x - 6, 42], [x, 6], [x + 9, 42]], '#b8865a'); s.disc(88, 74, 11, C.white); s.disc(22, 52, 3.4, C.dark); s.disc(11, 58, 3, '#e58f7c'); s.disc(36, 100, 14, '#a8744a', 6); });
      return (g, u) => {
        rays(g, 300, 420, u * .07, 'rgba(255,255,255,.18)'); g.drawImage(land, 0, 0); const y = lerp(540, 0, go(u, .1, .9)); stamp(g, seat, 300, 838 + y, { ay: 1 }); g.drawImage(bower, 0, Math.round(lerp(-420, 0, go(u, .3, 1)))); queen(g, 300, 826 + y); const breathe = Math.sin(u * 1.4); gleam(g, 300, 640 + y, u, on(u, 1.9), 88); coin(g, 300, 640 + y + breathe * 2, { s: 1.14 }); reach(g, '#c23a3a', 240, 546 + y, 238, 656 + y + breathe * 2, 1.1); reach(g, '#c23a3a', 360, 546 + y, 362, 656 + y + breathe * 2, 1.1);
        // the rabbit: three hops, then a rest and a wiggle
        const w = Math.max(0, u - 2) % 6, h = Math.min(w, 1.8) / .6, trip = Math.floor(Math.max(0, u - 2) / 6), k = clamp((trip % 2 ? 3 - h : h) / 3), air = w < 1.8 ? Math.abs(Math.sin(h * Math.PI)) : 0; if (u > 1.6) stamp(g, bunny, lerp(548, 446, k), 852 - air * 46, { ay: .95, sx: trip % 2 ? -1 : 1, s: pop(u, 1.6, .4), a: air * -.12, sy: 1 - air * .05 + (w > 2 ? Math.sin(u * 16) * .012 : 0) }); butterfly(g, 130 + Math.sin(u * .8) * 60, 560 + Math.sin(u * 1.6) * 46, 12, '#f2d060', u); motes(g, u, { n: 18, colours: ['#d8506a', '#f29ab0', C.white], speed: 28, sway: 34, size: 6, shape: 'petal', alpha: on(u, 1.8) });
      };
    },
  }),
  // King: everything he ever planted came up, and it came up around him
  story({
    sky: ['#c98a2c', '#f2c45a', '#f4e2a4'], bannerAt: 3, settleAt: 4.4, shakes: [[1.2, .4, 11]], bursts: [[2.3, 300, 440, [C.pale, C.gold, '#8f62ac', '#8fc06a']]],
    build() {
      const bull = (s, x, y) => { s.disc(x, y, 26, '#4a3a34', 28); s.disc(x, y + 17, 15, '#7a6254', 11); for (const d of [-1, 1]) { s.line([[x + d * 20, y - 15], [x + d * 42, y - 24], [x + d * 42, y - 42]], C.cream, 9); s.disc(x + d * 10, y - 3, 4, C.pale); s.disc(x + d * 6, y + 18, 3, C.dark); } };
      const seat = throne('#3f3540', '#c9a24a', (s, m) => { bull(s, m - 100, 74); bull(s, m + 100, 74); }, { w: 390, h: 590, arch: false }), base = piece(s => { castle(s, 510, 690, 1.3, '#d8c4a4', '#5f6fa0'); castle(s, 76, 690, .9, '#d8c4a4', '#c2602a'); ground(s, [[0, 690], [600, 684]], '#8a9a4a'); ground(s, [[0, 806], [600, 806]], '#6a7a3a'); }, 11);
      const king = sitter({ h: 460, robe: '#3f6a44', trim: C.gold, cape: '#2a4a34', hair: C.dark, beard: '#4a3428', hat: 'crown', collar: '#c23a2c', dots: '#8f62ac', smile: .6, boots: C.steel }), bunch = prop(80, 90, s => grapes(s, 40, 26, 1.1)), leafy = prop(60, 60, s => vine(s, 8, 32, 1, 1));
      const stems = [[[20, 860], [50, 700], [16, 540], [64, 390], [30, 250]], [[580, 860], [548, 700], [586, 540], [534, 390], [572, 250]], [[150, 860], [96, 780], [140, 700], [104, 620]], [[450, 860], [508, 780], [462, 700], [498, 620]]];
      const along = (p, q) => { const f = clamp(q) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(f)), t = f - i; return [lerp(p[i][0], p[i + 1][0], K.smooth(t)), lerp(p[i][1], p[i + 1][1], t)]; };
      return (g, u) => {
        rays(g, 300, 400, u * .06, 'rgba(255,255,255,.17)'); g.drawImage(base, 0, 0); const y = lerp(620, 0, go(u, .1, 1)); stamp(g, seat, 300, 846 + y, { ay: 1 }); glow(g, 300, 420 + y, 180, '#fff0b0', on(u, 2.2) * .7); king(g, 300, 834 + y);
        // the vines climb while he sits there, not needing to do a thing
        const k = clamp((u - 1.3) / 2.4); stems.forEach((p, v) => { if (k <= 0) return; const n = Math.ceil(30 * k); stroke(g, many(n + 1, i => { const [x, sy] = along(p, i / 30); return [x + Math.sin(u + i * .3) * 2, sy]; }), '#4a7a3a', 11); for (let i = 2; i < n; i += 3) { const [x, sy] = along(p, i / 30), t = pop(u, 1.3 + i / 30 * 2.4, .4); stamp(g, leafy, x, sy, { s: t * .9, sx: i % 2 ? 1 : -1, ax: .13, ay: .53, a: Math.sin(u * 1.3 + i) * .08 }); if (i % 6 === 2) stamp(g, bunch, x + (v % 2 ? -16 : 16), sy + 8, { s: t * .72, ay: .1, a: Math.sin(u * 1.1 + i) * .08 }); } });
        gleam(g, 416, 640 + y, u, on(u, 2.2), 74); spinCoin(g, 416, 640 + y, u, 1.6, 1.0, {}); reach(g, '#3f6a44', 358, 538 + y, 404, 700 + y, 1.1); stroke(g, [[170, 730 + y], [170, 520 + y]], C.gold, 13); dot(g, 170, 500 + y, 27, C.gold); dot(g, 164, 494 + y, 11, C.pale); reach(g, '#3f6a44', 242, 538 + y, 174, 634 + y, 1.1); butterfly(g, 300 + Math.sin(u * .7) * 220, 330 + Math.sin(u * 1.5) * 50, 12, '#f2d060', u); drifting(g, u, on(u, 2.2));
      };
    },
  }),
];
