// The Wands, suit of fire: an idea catches light, is fought for, carried too far, and learns to rule itself.
import * as K from './kit';
const { C, story, piece, folk, sitter, reach, steed, throne, wand, stamp, ground, castle, tree, mountains, sea, drift, sparks, bird, butterfly, flower, leaf, prop, pop, on, go, many, hit, glow, rays, fill, stroke, dot, twinkle, flame, motes, starPath, clamp, lerp, rnd, FIST, GREY } = K;

const EMBER = ['#ffb347', '#ffe39a', '#e8542a'];
const embers = (g, u, alpha, n = 26) => motes(g, u, { n, colours: EMBER, speed: -46, sway: 20, size: 3.6, alpha });

export const WANDS = [
  // Ace: a hand out of a cloud, and a stick that is suddenly alive
  story({
    sky: ['#e8823c', '#f7c265', '#fbe3a4'], bannerAt: 2.8, settleAt: 4, bursts: [[1.5, 270, 330, [C.pale, C.white, '#e8542a', C.green]]], shakes: [[1.5, .4, 14]], flashes: [1.5],
    build() {
      const land = piece(s => { mountains(s, 700, [[110, 640], [200, 690], [330, 660], [470, 706]], '#a9793f'); castle(s, 112, 668, .7, '#e6cfa0'); ground(s, [[0, 730], [200, 712], [420, 742], [600, 720]], C.green); for (const x of [430, 500, 556]) tree(s, x, 744, .5); }, 10);
      const river = piece(s => s.poly([[300, 730], [330, 730], [260, 780], [360, 830], [300, 900], [180, 900], [270, 830], [200, 780]], '#5fb0d8'), 0);
      const buds = [[236, 262, -1], [306, 298, 1], [232, 372, -1], [310, 404, 1], [238, 196, -1], [304, 214, 1]];
      const sprout = prop(80, 60, s => { s.line([[8, 50], [40, 28]], C.forest, 5); leaf(s, 30, 34, 1, 1.4, '#58a06c'); leaf(s, 22, 40, 1, .9, C.green); });
      return (g, u) => {
        const lit = on(u, 1.4, .3), sway = Math.sin(u * 1.4) * 5;
        rays(g, 270, 320, u * .12, `rgba(255,250,215,${.16 + .16 * lit})`); g.drawImage(land, 0, 0); g.drawImage(river, 0, 0);
        glow(g, 270, 300, 230 + Math.sin(u * 3) * 14, '#fff3b0', lit * .8);
        const x = lerp(520, 0, go(u, .3, 1)), up = lerp(60, 0, pop(u, 1.1, .5));
        g.save(); g.translate(x, up + sway);
        wand(g, 270, 350, { s: 1.12, a: hit(u, 1.5, .5) * .1 * Math.sin(u * 40) }); stamp(g, FIST(), 366, 470, { s: 1.12 });
        // it is not dead wood: it answers the hand
        buds.forEach(([bx, by, d], i) => stamp(g, sprout, bx, by, { s: pop(u, 1.6 + i * .16, .5), sx: d, ax: .1, ay: .85, a: Math.sin(u * 2 + i) * .1 }));
        if (lit) for (const [dx, k] of [[-12, .8], [12, .7], [0, 1.25]]) flame(g, 270 + dx, 138, k * lit, u, dx);
        g.restore();
        many(8, i => { const k = (u * .22 + i / 8) % 1; if (u > 2.4) { g.save(); g.translate(270 + Math.sin(k * 7 + i * 2) * 110, 210 + k * 500); g.rotate(k * 9 + i); dot(g, 0, 0, 11, '#58a06c', 5); g.restore(); } });
        embers(g, u, lit);
      };
    },
  }),
  // Two: a man on his own wall with the whole world in his hand
  story({
    sky: ['#5a7fb0', '#f0b98a', '#f7d9a4'], bannerAt: 2.8, settleAt: 4, bursts: [[2.3, 206, 420, [C.pale, C.white, '#8fd4f0']]],
    build() {
      const far = piece(s => { mountains(s, 560, [[80, 500], [180, 548], [430, 486], [520, 540]], '#7a83ad', '#f4ecd8'); ground(s, [[0, 600], [600, 592]], '#4f93b8'); s.poly([[330, 640], [470, 606], [600, 630], [600, 760], [300, 760]], C.green); for (const x of [470, 540]) tree(s, x, 664, .55); s.poly([[404, 660], [404, 636], [424, 622], [444, 636], [444, 660]], '#f3e6c6'); s.poly([[398, 638], [424, 614], [450, 638]], C.red); }, 9);
      const wall = piece(s => { for (let i = 0; i < 6; i++) s.poly([[i * 104 - 8, 690], [i * 104 + 58, 690], [i * 104 + 58, 742], [i * 104 - 8, 742]], '#a89a86'); s.poly([[0, 730], [600, 730], [600, 900], [0, 900]], C.stone); for (let y = 760; y < 860; y += 34) s.line([[0, y], [600, y]], C.grey, 3); flowerSign(s); }, 12);
      function flowerSign(s) { s.poly([[36, 756], [116, 756], [116, 836], [36, 836]], '#8a7a66'); s.line([[44, 764], [108, 828]], C.white, 7); s.line([[108, 764], [44, 828]], C.white, 7); s.disc(76, 796, 15, C.red); }
      const man = folk({ h: 460, robe: '#a8433a', trim: '#f2c06a', cape: C.wine, hat: 'cap', hatColour: C.red, look: -1 });
      return (g, u) => {
        g.drawImage(far, 0, 0); drift(g, u, [[80, 220, .8, 9], [420, 170, .6, 6]]);
        const come = go(u, .3, .9), y = lerp(500, 0, come), hold = go(u, 1.2, .6), gx = 196, gy = lerp(640, 430, hold) + Math.sin(u * 1.6) * 4;
        // the road he is dreaming of: from the globe out over the sea
        const k = clamp((u - 2.4) / 1.4);
        if (k > 0) { g.save(); g.setLineDash([12, 14]); g.lineDashOffset = -u * 30; stroke(g, many(Math.ceil(26 * k) + 1, i => { const q = i / 26; return [lerp(gx, 560, q), gy - 40 - Math.sin(q * 3.1) * 210 + q * 150]; }), C.white, 6); g.restore(); twinkle(g, lerp(gx, 560, k), gy - 40 - Math.sin(k * 3.1) * 210 + k * 150, 20, C.pale, u); }
        wand(g, 92, 560, { s: 1.15 * pop(u, .8, .5) }); wand(g, 500, 560, { s: 1.15 * pop(u, 1, .5) });
        g.save(); g.translate(0, y); man(g, 330, 850); reach(g, '#a8433a', 290, 560, 214, gy + 46 - y); reach(g, C.wine, 372, 560, 478, 570); g.restore();
        if (hold > 0) {
          glow(g, gx, gy, 110, '#d9f2ff', hold * (.6 + .2 * Math.sin(u * 2))); dot(g, gx, gy, 46 * hold, '#3f94c4');
          g.save(); g.beginPath(); g.arc(gx, gy, 46 * hold, 0, 7); g.clip();
          for (const [ox, oy, r] of [[0, -14, 22], [46, 16, 18], [100, -6, 26], [146, 20, 16]]) { const px = gx - 70 + ((ox + u * 30) % 190); dot(g, px, gy + oy, r, '#5fae6f', r * .7); }
          dot(g, gx + 20, gy + 8, 50, 'rgba(10,30,70,.22)'); g.restore(); stroke(g, many(20, i => [gx + Math.cos(i * .1 + 3.4) * 38, gy + Math.sin(i * .1 + 3.4) * 38]), 'rgba(255,255,255,.7)', 4);
        }
        g.drawImage(wall, 0, 0); bird(g, 430 + Math.sin(u * .4) * 90, 300 + Math.sin(u) * 14, 11, '#4a3f4f', u); embers(g, u, on(u, 2.4), 12);
      };
    },
  }),
  // Three: seen from behind, watching the ships he sent out come alive on the light
  story({
    sky: ['#d8683c', '#f5a653', '#fbe08e'], bannerAt: 2.7, settleAt: 4,
    build() {
      const cliff = piece(s => { ground(s, [[0, 730], [130, 712], [330, 728], [480, 760], [600, 750]], '#7a5a3a'); ground(s, [[0, 770], [260, 752], [600, 800]], '#5d7a45'); for (let i = 0; i < 12; i++) s.line([[i * 52 + 14, 800], [i * 52 + 20, 782]], '#7da05a', 5); }, 13);
      const ship = prop(150, 150, s => { s.poly([[12, 104], [138, 104], [116, 136], [34, 136]], C.wood); s.line([[74, 104], [74, 14]], C.brown, 6); s.poly([[80, 20], [128, 90], [80, 92]], C.cream); s.poly([[68, 28], [68, 92], [24, 90]], '#f6d3a0'); s.poly([[74, 14], [98, 20], [74, 28]], C.red); });
      const man = folk({ h: 440, robe: '#c23a2c', trim: '#f2c06a', cape: '#3f7d5a', behind: true, hair: C.dark, hat: 'band', hatColour: C.gold });
      return (g, u) => {
        const sink = 452 + Math.sin(u * .4) * 3; glow(g, 300, sink, 320, '#fff0a8'); rays(g, 300, sink, u * .06, 'rgba(255,245,190,.2)', 18); dot(g, 300, sink, 74, '#fff3c4');
        drift(g, u, [[60, 260, .7, 7], [380, 220, .9, 5]]);
        sea(g, u, 498, { rows: 5, colours: ['#e8a24a', '#cf7f43', '#a9634a', '#7f4f55', '#5c4260'], gap: 44, high: 6 });
        for (let i = 0; i < 7; i++) stroke(g, [[300 - 70 + i * 7 + Math.sin(u * 2 + i) * 16, 520 + i * 24], [300 + 70 - i * 7 + Math.sin(u * 2 + i) * 16, 520 + i * 24]], 'rgba(255,245,190,.55)', 5);
        [[120, 548, .55, 0], [470, 590, .8, .4], [250, 520, .36, .8]].forEach(([x, y, s, late], i) => { const t = go(u, .5 + late, 2.6), px = lerp(300, x, t) + Math.sin(u * .3 + i) * 16; stamp(g, ship, px, y + Math.sin(u * 1.7 + i) * 5, { s: s * lerp(1.6, 1, t), ay: .9, a: Math.sin(u * 1.4 + i) * .05, alpha: on(u, .3 + late), sx: i % 2 ? 1 : -1 }); stroke(g, [[px - 40 * s, y + 6], [px + 60 * s, y + 9]], 'rgba(255,255,255,.6)', 4); });
        g.drawImage(cliff, 0, 0);
        [[92, .2], [468, .45], [540, .7]].forEach(([x, at]) => wand(g, x, lerp(1100, 610, pop(u, at, .6)), { s: 1.05 }));
        const y = lerp(460, 0, go(u, .4, .9)), breeze = Math.sin(u * 2) * .012; g.save(); g.translate(0, y); man(g, 300, 836, { a: breeze }); reach(g, '#3f7d5a', 346, 560, 462, 530); g.restore();
        for (let i = 0; i < 3; i++) bird(g, (u * (30 + i * 8) + i * 170) % 700 - 50, 300 + i * 34 + Math.sin(u + i) * 12, 10, '#5a3040', u, i); embers(g, u, on(u, 2.2), 14);
      };
    },
  }),
  // Four: four posts, one garland, and people running out to dance under it
  story({
    sky: ['#f6c53c', '#fbd968', '#fdeeb0'], bannerAt: 2.9, settleAt: 4.1, bursts: [[2.4, 300, 300, [C.red, C.white, '#f29ab0', C.green, C.pale]]],
    build() {
      const back0 = piece(s => { castle(s, 300, 650, 1.7, '#cbbfae', C.red); ground(s, [[0, 660], [600, 650]], '#8fae5a'); s.poly([[230, 900], [276, 654], [324, 654], [370, 900]], '#f3dfa8'); for (const x of [44, 556]) tree(s, x, 676, .8); }, 10);
      const gate = piece(s => { ground(s, [[0, 790], [600, 784]], '#6f9a4c'); }, 9);
      const she = folk({ h: 280, robe: C.white, trim: '#8fb8e8', hair: '#c8862f', long: true, hat: 'wreath', hatColour: '#f29ab0' }), he = folk({ h: 290, robe: '#a83a5a', trim: C.pale, hair: C.dark, hat: 'wreath', hatColour: C.red });
      const posy = prop(90, 80, s => { for (const [x, y, k] of [[30, 34, C.red], [54, 28, C.white], [44, 50, '#f29ab0'], [66, 48, C.gold], [24, 54, C.white]]) s.disc(x, y, 14, k); s.poly([[34, 58], [56, 58], [46, 78]], C.green); });
      return (g, u) => {
        rays(g, 300, 480, u * .1, 'rgba(255,255,255,.2)'); g.drawImage(back0, 0, 0);
        const beat = Math.abs(Math.sin(u * 3.4)), come = go(u, 1.5, .8);
        [[she, 238, -1], [he, 362, 1]].forEach(([who, x, d]) => { const y = 772 - beat * 16 * come, px = x + d * (1 - come) * 60 + Math.sin(u * 1.7) * 10; g.save(); g.globalAlpha *= on(u, 1.4, .3); who(g, px, y, { a: Math.sin(u * 3.4) * .06 * d, s: lerp(.6, 1, come) }); reach(g, d < 0 ? C.white : '#a83a5a', px - 32 * d * -1, y - 180, px + d * 58, y - 296 - beat * 12, .7); stamp(g, posy, px + d * 60, y - 318 - beat * 12, { a: Math.sin(u * 3.4) * .3 }); g.restore(); });
        g.drawImage(gate, 0, 0);
        [[62, .2], [176, .4], [424, .6], [538, .8]].forEach(([x, at]) => wand(g, x, lerp(1200, 530, pop(u, at, .55)), { s: 1.32 }));
        // the garland ties itself from post to post
        const k = clamp((u - 1.2) / 1.2), n = Math.floor(44 * k), hang = i => { const q = i / 43; return [lerp(66, 534, q), 296 + Math.sin(q * 3.1416) * 96 + Math.sin(u * 1.5 + q * 6) * 5]; };
        if (n > 1) { stroke(g, many(n, hang), C.forest, 16); for (let i = 0; i < n; i++) { const [x, y] = hang(i), t = pop(u, 1.2 + i * .027, .4); dot(g, x + (i % 3 - 1) * 10, y + (i % 2 ? 11 : -10), 17 * t, i % 2 ? C.green : C.forest, 11 * t); if (i % 4 === 1) flower(g, x, y + 8, 11 * t, [C.red, C.white, '#f29ab0', '#f2b45a'][(i >> 2) % 4], C.pale, 5); } }
        for (const x of [66, 534]) { const t = pop(u, 1.3 + (x > 300 ? 1 : 0), .4); fill(g, [[x, 296], [x - 28 * t, 366], [x - 10 * t, 372]], C.red); fill(g, [[x, 296], [x + 28 * t, 366], [x + 10 * t, 372]], '#e8606a'); dot(g, x, 294, 13 * t, C.red); }
        motes(g, u, { n: 30, colours: [C.red, '#f29ab0', C.white, C.gold], speed: 62, sway: 30, size: 6, shape: 'petal', alpha: on(u, 2.4) });
      };
    },
  }),
  // Five: five friends, five ideas, nobody listening
  story({
    sky: ['#4f93c8', '#a8d4e8', '#f2dca0'], bannerAt: 2.7, settleAt: 3.9, shakes: [[1.3, .3, 10], [1.9, .3, 12], [2.5, .4, 14]], bursts: [[2.5, 300, 330, [C.pale, C.white, '#ff9a3c']]],
    build() {
      const land = piece(s => { ground(s, [[0, 700], [160, 676], [380, 700], [600, 670]], '#c9a35c'); ground(s, [[0, 760], [220, 742], [600, 772]], '#8a9a4e'); for (let i = 0; i < 9; i++) s.disc(40 + i * 66, 800 + rnd(i) * 30, 8 + rnd(i + 2) * 9, '#b08a4c', 6); }, 11);
      const team = [[300, 664, '#3f7d5a', '#e0a03e', 280, .5], [150, 744, '#e3b04a', C.red, 290, .1], [448, 740, '#7a4f9a', '#c8862f', 290, .3], [196, 822, '#c23a2c', C.dark, 310, .7], [410, 828, '#3f7fb0', '#8a4a2a', 310, .9]]
        .map(([x, y, robe, hair, h, at], i) => ({ x, y, robe, h, at, who: folk({ h, robe, hair, legs: ['#f3e6c6', '#8a4a2a', C.pale, '#5a7f4a', '#e8b844'][i], trim: C.pale, smile: i % 2 ? 0 : -1, look: x < 300 ? 1 : -1 }) }));
      const CLASH = 1.2;
      return (g, u) => {
        drift(g, u, [[60, 210, .9, 16], [360, 270, .7, 11], [240, 160, .5, 8]]); g.drawImage(land, 0, 0);
        const beat = Math.max(0, u - 1.3), blow = beat % CLASH, n = Math.floor(beat / CLASH);
        team.forEach((p, i) => {
          const d = p.x < 300 ? 1 : -1, come = go(u, p.at, .7), x = p.x - d * (1 - come) * 380, hop = Math.abs(Math.sin(u * 5 + i * 1.7)) * 13;
          // each swings at the middle, none in time with another
          const swing = Math.sin(u * 2 * Math.PI / CLASH + (i % 2 ? 3.14 : 0)) * .34, y = p.y - hop, hx = x + d * 46, hy = y - p.h * .86;
          p.who(g, x, y, { a: swing * .22 }); wand(g, hx + d * 40, hy - 70, { s: .92, a: d * .62 + swing }); reach(g, p.robe, x + d * 26, y - p.h * .63, hx + d * 6, hy + 14, .8);
        });
        const [cx, cy] = [[300, 330], [214, 420], [392, 400]][n % 3];
        if (u > 1.3) { sparks(g, blow, cx, cy, { n: 16, reach: 130, life: .5 }); twinkle(g, cx, cy, 60 * hit(blow, 0, .25), C.white, n); }
        many(4, i => { const k = ((u * .9 + i * .25) % 1); if (u > .8) dot(g, 110 + i * 128, 820 - k * 30, 10 + 18 * k, `rgba(214,184,130,${.5 * (1 - k)})`); }); embers(g, u, on(u, 1.4), 18);
      };
    },
  }),
  // Six: home in triumph, the wreath tied high where everyone can see it
  story({
    sky: ['#3f8fd0', '#8fcbee', '#fbe6b0'], bannerAt: 2.9, settleAt: 4.1, bursts: [[2.3, 300, 250, [C.red, C.pale, C.white, C.green]]], flashes: [2.3],
    build() {
      const town = piece(s => { castle(s, 110, 640, 1, '#e2cfa8'); castle(s, 500, 636, 1.1, '#d8c09a', '#7a4f9a'); ground(s, [[0, 640], [600, 636]], '#a8b45c'); ground(s, [[0, 790], [600, 784]], '#d8bd84'); }, 10);
      const horse = steed({ coat: C.white, mane: '#d9cfc0', rein: C.red, cloth: '#5fa05a' });
      const hero = folk({ h: 300, robe: '#b8402f', trim: C.gold, cape: C.wine, hat: 'wreath', hatColour: '#7dbb5a', hair: C.dark, legs: '#e8b844', look: -1 });
      const crowd = many(7, i => folk({ h: 190 + (i % 3) * 16, robe: ['#e3b04a', '#3f7d5a', '#7a4f9a', '#c23a2c', '#3f7fb0'][i % 5], hair: [C.dark, C.brown, '#c8862f'][i % 3], hat: i % 3 === 1 ? 'cap' : null, hatColour: C.red }));
      const wreath = prop(150, 150, s => { for (let i = 0; i < 18; i++) { const a = i * .349; s.disc(75 + Math.cos(a) * 46, 75 + Math.sin(a) * 46, 15, i % 2 ? C.green : C.forest, 11); } s.poly([[60, 116], [46, 148], [66, 140], [75, 122], [84, 140], [104, 148], [90, 116]], C.red); });
      return (g, u) => {
        rays(g, 300, 300, u * .12, 'rgba(255,255,255,.17)'); drift(g, u, [[40, 200, .8, 10], [400, 260, .6, 7]]); g.drawImage(town, 0, 0);
        const hop = i => Math.abs(Math.sin(u * 4 + i * 1.3)) * 14 * on(u, 1.2);
        crowd.forEach((who, i) => { const x = 20 + i * 94; who(g, x, 742 - hop(i), {}); if (i % 2 === 0) wand(g, x + 40, 520 - hop(i), { s: .8, a: Math.sin(u * 3 + i) * .08 }); });
        const x = lerp(860, 320, go(u, .3, 1.8)), moving = 1 - go(u, .3, 1.8), trot = Math.abs(Math.sin(u * 5)) * 8;
        horse(g, x, 838, u, { s: 1.08, swing: .16 + .3 * moving, pace: 5 + moving * 6, lift: trot }, gg => {
          gg.save(); gg.translate(0, -218); hero(gg, 0, 40, {}); wand(gg, -58, -236, { s: 1.12, a: Math.sin(u * 1.8) * .04 }); reach(gg, '#b8402f', -34, -150, -58, -176, .8); reach(gg, '#b8402f', 34, -150, 6, -66, .8);
          const t = pop(u, 2.1, .6); glow(gg, -58, -420, 130 * t, '#fff3b0', .8); stamp(gg, wreath, -58, -396, { s: t, a: Math.sin(u * 2) * .06 }); gg.restore();
        });
        motes(g, u, { n: 40, colours: [C.red, C.gold, C.white, '#5fa0d8', '#f29ab0'], speed: 96, sway: 34, size: 6, shape: 'petal', alpha: on(u, 2.2) });
      };
    },
  }),
  // Seven: one against six, and he has the higher ground
  story({
    sky: ['#35699e', '#7fb8dc', '#f2d9a0'], bannerAt: 2.9, settleAt: 4.1, shakes: [[1.5, .3, 9], [2.3, .4, 15]], bursts: [[2.3, 300, 560, ['#b08a4c', C.pale, C.white]]],
    build() {
      const hill = piece(s => { mountains(s, 690, [[90, 610], [200, 680], [440, 600], [540, 670]], '#7f8fae'); ground(s, [[0, 860], [90, 800], [170, 716], [240, 690], [370, 688], [440, 722], [520, 808], [600, 850]], '#6f8f4a'); for (const [x, y] of [[210, 730], [330, 716], [420, 756], [270, 780]]) s.line([[x, y], [x + 7, y - 16], [x + 14, y]], '#93b465', 5); }, 13);
      const man = folk({ h: 400, robe: '#4f8f4a', trim: C.pale, legs: '#e0843c', hair: C.dark, smile: 0, look: -1 });
      const foes = [[70, .4, .28], [160, .6, .12], [250, .8, .05], [350, .9, -.05], [440, .7, -.13], [530, .5, -.28]];
      return (g, u) => {
        K.wind(g, u, { n: 6, top: 180, bottom: 520 }); drift(g, u, [[80, 230, .8, 22], [380, 180, .6, 17]]); g.drawImage(hill, 0, 0);
        const push = u < 2.3 ? go(u, 1.9, .4) : 1, sweep = u < 2.3 ? lerp(.9, .62, push) : .62 + Math.sin(u * 2.4) * .16, brace = Math.sin(u * 2.4) * .04, y = 716 - lerp(-400, 0, go(u, .2, .7)) * -1;
        man(g, 300, y, { a: brace }); wand(g, 296, y - 236, { s: 1.24, a: sweep + .42 }); reach(g, '#4f8f4a', 262, y - 252, 214, y - 178); reach(g, '#4f8f4a', 338, y - 252, 372, y - 302);
        const wave = u - 2.3, jab = i => Math.max(0, Math.sin(u * 2.4 + i * 1.9)) * 46;
        foes.forEach(([x, at, a], i) => { const back1 = u > 2.3 ? 60 * Math.exp(-wave * 1.4) + 24 : 0; wand(g, x, lerp(1180, 850, pop(u, at, .5)) - jab(i) + back1, { s: 1.05, a: a + Math.sin(u * 3 + i) * .03 }); });
        if (u > 2.3) { const k = (wave % 2.62); sparks(g, k, 190 + (Math.floor(wave / 2.62) % 3) * 110, 600, { n: 14, reach: 110 }); }
        glow(g, 300, y - 240, 240, '#fff3b0', on(u, 2.3) * .28); embers(g, u, on(u, 2.2), 24);
      };
    },
  }),
  // Eight: everything at once, in the air
  story({
    sky: ['#2f7fc8', '#7cc4ee', '#e8f3e0'], bannerAt: 2.6, settleAt: 3.8, shakes: [[2.2, .35, 12]],
    build() {
      const land = piece(s => { mountains(s, 740, [[100, 690], [260, 730], [430, 680], [540, 728]], '#8fae7a'); ground(s, [[0, 770], [300, 752], [600, 778]], C.green); castle(s, 110, 768, .6, '#e2cfa8'); }, 9);
      const river = piece(s => s.poly([[350, 760], [396, 758], [360, 800], [440, 840], [400, 900], [250, 900], [330, 840], [300, 800]], '#5fb0d8'), 0);
      const lane = many(8, i => ({ off: (i - 3.5) * 62, at: .3 + i * .16, len: .84 + rnd(i) * .2 }));
      return (g, u) => {
        drift(g, u, [[30, 200, .9, -40], [300, 330, .7, -56], [480, 170, .6, -34], [180, 560, .5, -60]]);
        g.drawImage(land, 0, 0); g.drawImage(river, 0, 0);
        const A = .46; g.save(); g.translate(300, 430); g.rotate(A);
        lane.forEach((l, i) => {
          // they shoot in, then keep flying: the sky rushes past instead
          const t = go(u, l.at, .8), x = lerp(-900, 0, t) + Math.sin(u * 2.1 + i * 1.4) * 20 + (i % 2 ? 26 : -26), y = l.off + Math.sin(u * 3 + i) * 3;
          for (let j = 0; j < 3; j++) { const w = 90 + rnd(i * 3 + j) * 130, sx = x - 210 - ((u * 500 + j * 90) % 200); stroke(g, [[sx - w, y + (j - 1) * 9], [sx, y + (j - 1) * 9]], `rgba(255,255,255,${.4 * on(u, l.at + .2)})`, 4); }
          wand(g, x, y, { s: l.len, a: Math.PI / 2 }); if (t > .9) flame(g, x + 212 * l.len, y + 8, .35, u, i);
        });
        g.restore();
        if (u > 2.2) sparks(g, u - 2.2, 500, 560, { n: 18, reach: 170, life: .7 });
        motes(g, u, { n: 20, colours: ['#58a06c', C.green, C.pale], speed: 80, sway: 60, size: 5, shape: 'petal', alpha: on(u, 1.4) }); embers(g, u, on(u, 2), 16);
      };
    },
  }),
  // Nine: hurt, tired, and still standing at the gate
  story({
    sky: ['#1f2f55', '#51598c', '#c98a6a'], bannerAt: 3, settleAt: 4.2, shakes: [[1.7, .3, 8]],
    build() {
      const hills = piece(s => { mountains(s, 640, [[120, 590], [260, 630], [420, 580], [530, 624]], '#3f4a72'); ground(s, [[0, 690], [600, 684]], '#54603f'); ground(s, [[0, 770], [600, 766]], '#8f8a78'); for (let i = 0; i < 9; i++) s.line([[i * 74 - 10, 770], [i * 74 - 30, 900]], '#7a7566', 4); }, 11);
      const man = folk({ h: 440, robe: '#b0642e', trim: '#e3b04a', legs: '#d8c08a', hair: C.dark, hat: 'band', hatColour: C.white, smile: -1, eyes: 'none', collar: '#f3e6c6' });
      const posts = [[40, 0], [108, .1], [176, .2], [236, .3], [380, .35], [440, .45], [500, .55], [562, .65]];
      return (g, u) => {
        for (let i = 0; i < 26; i++) twinkle(g, rnd(i + 2) * 600, 130 + rnd(i + 9) * 260, 2 + 2.5 * Math.max(0, Math.sin(u * 1.6 + i)), '#dbe6ff');
        g.drawImage(hills, 0, 0);
        const alarm = K.since0(u, 1.7, 5.2); // something knocks on the fence now and then
        posts.forEach(([x, at], i) => wand(g, x, lerp(1150, 566 + (i % 3) * 14, pop(u, .2 + at, .5)), { s: 1.12, a: Math.sin(u * 30 + i) * .05 * hit(alarm, 0, .5) + (rnd(i) - .5) * .06 }));
        const breathe = Math.sin(u * 1.7) * 3, y = 838 + lerp(420, 0, go(u, .8, .8));
        wand(g, 366, y - 240, { s: 1.24, a: -.05 }); man(g, 292, y, { a: .025 + breathe * .002 });
        // his eyes go to the noise, and then along the whole fence
        const looking = alarm < 1.2 ? 1 : Math.sin(u * .8), ey = y - 340 + breathe * .3; for (const d of [-1, 1]) { dot(g, 292 + d * 19 + looking * 8, ey, 7, C.dark, 8); stroke(g, [[292 + d * 9 + looking * 8, ey - 14 + (alarm < 1.2 ? -5 : 0)], [292 + d * 29 + looking * 8, ey - 15 - (alarm < 1.2 ? 5 : -3)]], C.dark, 5); }
        reach(g, '#b0642e', 336, y - 276, 368, y - 320); reach(g, '#b0642e', 250, y - 276, 352, y - 230);
        glow(g, 366, y - 470, 80, '#ffd98a', .5 + .2 * Math.sin(u * 5)); flame(g, 366, y - 456, .8 * on(u, 1.6), u, 2); embers(g, u, on(u, 1.6) * .8, 14);
      };
    },
  }),
  // Ten: he can hardly see the town over what he is carrying
  story({
    sky: ['#4a8fc0', '#a6d2e4', '#f7dca0'], bannerAt: 2.9, settleAt: 4.1,
    build() {
      const road = piece(s => { ground(s, [[0, 730], [600, 700]], '#d6b36c'); ground(s, [[0, 800], [600, 790]], '#c09a54'); }, 10);
      const town = prop(260, 200, s => { castle(s, 130, 180, 1.25, '#e2cfa8'); });
      const bush = prop(120, 150, s => tree(s, 60, 146, .9));
      const bundle = prop(420, 520, (s, c) => { for (let i = 0; i < 10; i++) { const a = (i - 4.5) * .085; c.save(); c.translate(210, 330); c.rotate(a); c.drawImage(K.WAND(), -50, -310 + Math.abs(i - 4.5) * 6); c.restore(); } s.line([[160, 338], [262, 338]], '#e8d2a0', 17); s.line([[160, 350], [262, 330]], '#c9a866', 5); }, 9);
      const man = folk({ h: 380, robe: '#c26a34', trim: '#e3b04a', legs: '#d8c08a', hair: '#e0a03e', behind: true });
      return (g, u) => {
        const walk = u * 26, near = on(u, 2.6, 1.5); drift(g, u, [[60, 200, .8, 8], [380, 250, .6, 6]]);
        g.drawImage(road, 0, 0); stamp(g, town, 500 - near * 18, 720, { ay: .95, s: lerp(.66, .84, near) });
        many(3, i => stamp(g, bush, ((i * 270 - walk) % 810 + 810) % 810 - 90, 748 + i * 6, { ay: .97, s: .8 }));
        for (let i = 0; i < 9; i++) { const x = ((i * 83 - walk * 1.6) % 747 + 747) % 747 - 60; dot(g, x, 820 + (i % 3) * 12, 9, '#a8843f', 5); }
        // every step costs him: down, a wobble, and up again
        const step = Math.abs(Math.sin(u * 2.6)), come = go(u, .3, 1.2), x = lerp(-240, 268, come), y = 826 - step * 9, tilt = .3 + step * .05;
        g.save(); g.translate(x, y); g.rotate(tilt); man(g, 0, 0); g.restore();
        stamp(g, bundle, x + 146, y - 236, { ay: .7, a: .2 + Math.sin(u * 2.6) * .035, s: .98 });
        reach(g, '#c26a34', x + 52, y - 226, x + 156, y - 200); reach(g, '#c26a34', x + 92, y - 246, x + 178, y - 246);
        many(3, i => { const k = (u * .9 + i / 3) % 1; if (u > 1.4) dot(g, x + 60 - k * 46 - i * 9, y - 350 - Math.sin(k * 3) * 40 + k * 60, 6 * (1 - k * .5), '#c8ecff', 8 * (1 - k * .5)); });
        K.many(3, i => { const k = (u * .83 + i / 3) % 1; dot(g, x - 20 - k * 50, 826 - k * 20, 6 + 16 * k, `rgba(214,184,130,${.55 * (1 - k)})`); }); embers(g, u, on(u, 2) * .6, 10);
      };
    },
  }),
  // Page: a boy in the desert who has just noticed that his stick is growing
  story({
    sky: ['#4f9fd8', '#bfe0ea', '#fbdc9a'], bannerAt: 2.7, settleAt: 3.9, bursts: [[2.1, 402, 236, [C.pale, '#ff9a3c', C.white, C.green]]],
    build() {
      const sand = piece(s => { for (const [x, y, k] of [[110, 650, 150], [250, 664, 110], [520, 654, 140]]) { s.poly([[x - k, 700], [x, y - k * .8], [x + k, 700]], '#e0a04a'); s.poly([[x, y - k * .8], [x + k, 700], [x + k * .2, 700]], '#c07f38'); } ground(s, [[0, 700], [200, 690], [420, 706], [600, 692]], '#eec074'); ground(s, [[0, 780], [320, 764], [600, 788]], '#d99a4c'); }, 11);
      const boy = folk({ h: 420, robe: '#f2c53c', trim: '#c2602a', legs: '#e0643c', cape: '#e3913a', hat: 'cap', hatColour: C.cream, hair: '#c8862f', dots: '#c2402a', look: 1, boots: '#f2c53c' });
      const lizard = prop(130, 60, s => { s.line([[8, 40], [30, 28], [52, 38], [78, 28]], '#e8542a', 11); s.disc(94, 26, 17, '#e8542a', 11); s.disc(100, 21, 3, C.dark); for (const x of [40, 72]) s.line([[x, 32], [x - 8, 52]], '#e8542a', 6); for (const x of [34, 54, 74]) s.disc(x, 31, 3, C.pale); }, 4);
      return (g, u) => {
        glow(g, 120, 230, 190, '#fff3b0', .9); dot(g, 120, 230, 54, C.pale); g.drawImage(sand, 0, 0);
        const y = lerp(1300, 838, go(u, .3, .8)), lit = on(u, 2, .4), lean = Math.sin(u * 1.5) * .02;
        wand(g, 402, y - 330, { s: 1.4, a: lean }); boy(g, 262, y, { a: lean }); reach(g, '#f2c53c', 306, y - 264, 396, y - 330); reach(g, '#f2c53c', 232, y - 264, 388, y - 230);
        many(5, i => { const t = pop(u, 1.4 + i * .18, .45), by = y - 560 + i * 74, d = i % 2 ? 1 : -1; g.save(); g.translate(402 + d * 12, by); g.scale(d * t, t); g.rotate(Math.sin(u * 2 + i) * .12); fill(g, [[0, 0], [16, -20], [42, -18], [28, 4]], '#58a06c'); g.restore(); });
        glow(g, 402, y - 610, 130 * lit, '#ffe39a', .9); flame(g, 402, y - 590, 1.25 * lit + Math.sin(u * 8) * .06 * lit, u, 1); many(5, i => twinkle(g, 402 + Math.cos(u * 1.4 + i * 1.257) * 66, y - 620 + Math.sin(u * 1.4 + i * 1.257) * 46, 9 * lit, C.white, u));
        const run = ((u * 46) % 860) - 140; if (u > 2.4) stamp(g, lizard, run, 806 + Math.sin(u * 14) * 3, { a: Math.sin(u * 14) * .06 }); embers(g, u, lit, 22);
      };
    },
  }),
  // Knight: no plan, no brakes
  story({
    sky: ['#d8582c', '#f29a44', '#fbd98a'], bannerAt: 2.7, settleAt: 3.9, shakes: [[1.3, .4, 16]], bursts: [[1.3, 300, 760, ['#e0a04a', '#f7c265', '#c07f38']]],
    build() {
      const sand = piece(s => { for (const [x, k] of [[90, 120], [230, 90], [500, 150]]) { s.poly([[x - k, 690], [x, 690 - k * .8], [x + k, 690]], '#c9783a'); s.poly([[x, 690 - k * .8], [x + k, 690], [x + k * .2, 690]], '#a85a30'); } ground(s, [[0, 690], [300, 680], [600, 694]], '#e8a850'); ground(s, [[0, 790], [600, 780]], '#cf8640'); }, 11);
      const horse = steed({ coat: '#a8532a', mane: '#5a2414', rein: C.gold, cloth: '#e8b844' });
      const rider = folk({ h: 300, robe: '#f2c53c', trim: '#c2402a', legs: C.silver, hat: 'helmet', hatColour: '#e8542a', dots: '#c2402a', look: -1, boots: C.steel });
      return (g, u) => {
        rays(g, 300, 500, u * .15, 'rgba(255,240,190,.16)'); for (let i = 0; i < 5; i++) { const y = 610 + i * 14; stroke(g, many(16, j => [j * 42 - 10, y + Math.sin(j * .9 + u * 5 + i) * 4]), 'rgba(255,230,170,.3)', 3); }
        g.drawImage(sand, 0, 0);
        const t = go(u, .2, 1.1), x = lerp(900, 330, t), rear = u < 1.3 ? 0 : .3 * Math.max(0, Math.sin((u - 1.3) * 1.25)) + .06, run = 1 - go(u, .9, .5);
        horse(g, x, 822, u, { s: 1.16, swing: .2 + .5 * run, pace: 7 + run * 9, rear, lift: Math.abs(Math.sin(u * 8)) * 14 * run }, gg => {
          gg.save(); gg.translate(4, -214); rider(gg, 0, 46);
          // his plume and sleeves are on fire, and he has not noticed
          for (const [fx, fy, k] of [[52, -282, 1.0], [80, -262, .8], [46, -120, .7], [62, -92, .55]]) flame(gg, fx, fy, k * (1 + Math.sin(u * 9 + fx) * .1), u, fx);
          wand(gg, -78, -190, { s: .92, a: -.3 + Math.sin(u * 3) * .06 }); reach(gg, '#f2c53c', -28, -150, -76, -168, .8); reach(gg, '#f2c53c', 32, -150, -30, -70, .8); flame(gg, -138, -368, .9, u, 5); gg.restore();
        });
        many(9, i => { const k = (u * 1.3 + i / 9) % 1; dot(g, x + 90 + k * 170 * (run + .35), 820 - k * 60 * rnd(i + 3), 8 + 26 * k, `rgba(240,196,120,${.6 * (1 - k)})`); }); K.wind(g, u, { n: 7, top: 240, bottom: 740, speed: 420, colour: 'rgba(255,240,200,.5)', alpha: .4 + run * .6 }); embers(g, u, 1, 34);
      };
    },
  }),
  // Queen: sunflowers turn to her; so does the cat
  story({
    sky: ['#f2a83c', '#fbd36a', '#fdeeb8'], bannerAt: 2.7, settleAt: 3.9, bursts: [[2.1, 300, 330, [C.gold, C.pale, '#e8542a']]],
    build() {
      const seat = throne('#c23a2c', C.gold, (s, m) => { for (const d of [-1, 1]) { s.disc(m + d * 62, 130, 24, C.gold); s.disc(m + d * 62, 130, 15, '#a8622f'); for (let i = 0; i < 8; i++) s.disc(m + d * 62 + Math.cos(i * .785) * 22, 130 + Math.sin(i * .785) * 22, 6, C.gold); } }, { w: 350, h: 560 });
      const base = piece(s => { for (const [x, k] of [[60, 120], [540, 130]]) s.poly([[x - k, 700], [x, 700 - k * .8], [x + k, 700]], '#e0a04a'); ground(s, [[0, 700], [600, 694]], '#eec074'); ground(s, [[0, 800], [600, 800]], '#b8a888'); }, 11);
      const queen = sitter({ h: 440, robe: '#f2c53c', trim: '#c2602a', cape: C.white, hair: '#c8642c', long: true, hat: 'crown', collar: C.white });
      const cat = prop(110, 150, s => { s.disc(55, 100, 30, '#1d1620', 42); s.disc(55, 50, 25, '#1d1620', 22); s.poly([[33, 42], [34, 14], [52, 32]], '#1d1620'); s.poly([[77, 42], [76, 14], [58, 32]], '#1d1620'); s.line([[40, 136], [70, 136]], '#1d1620', 12); s.disc(55, 60, 3, '#e58f7c'); });
      const sun = prop(130, 130, s => { s.poly(starPath(65, 65, 60, 14), C.gold); s.poly(starPath(65, 65, 46, 12, .26), C.pale); s.disc(65, 65, 25, C.brown); for (let i = 0; i < 7; i++) s.disc(65 + Math.cos(i * .9) * 13, 65 + Math.sin(i * .9) * 13, 3.5, C.wood); });
      return (g, u) => {
        rays(g, 300, 380, u * .1, 'rgba(255,255,255,.2)'); g.drawImage(base, 0, 0);
        [[60, 470, .8], [540, 500, .9], [110, 590, .62], [492, 620, .6]].forEach(([x, y, k], i) => { const t = pop(u, .9 + i * .18, .6); stroke(g, [[x, 800], [x + Math.sin(u + i) * 5, lerp(800, y, t)]], C.green, 11); stamp(g, sun, x + Math.sin(u + i) * 5, lerp(800, y, t), { s: k * t, a: Math.sin(u * 1.3 + i) * .12 }); });
        const y = lerp(520, 0, go(u, .2, .8)); stamp(g, seat, 300, 838 + y, { ay: 1 }); glow(g, 300, 430 + y, 170, '#fff3b0', on(u, 2) * .7); queen(g, 300, 826 + y);
        wand(g, 176, 560 + y, { s: 1.25, a: -.03 }); reach(g, '#f2c53c', 246, 546 + y, 182, 600 + y); const t = pop(u, 1.7, .5); reach(g, '#f2c53c', 354, 546 + y, 414, 520 + y); stroke(g, [[416, 566 + y], [418, 440 + y]], C.green, 8); stamp(g, sun, 418, 430 + y, { s: .74 * t, a: Math.sin(u * 1.4) * .1 });
        // the black cat: a slow tail, and a slow blink
        const cy = lerp(1000, 852, pop(u, 2, .5)), blink = Math.sin(u * 1.1) > .93 ? .15 : 1; stroke(g, many(9, i => [338 + i * 9 + Math.sin(u * 2 + i * .4) * i * 1.4, cy - 14 - i * i * .9 + Math.cos(u * 2) * i * .8]), '#1d1620', 12); stamp(g, cat, 300, cy, { ay: .95 }); for (const d of [-1, 1]) dot(g, 300 + d * 11, cy - 95, 6, '#9be05a', 7 * blink); embers(g, u, on(u, 2), 18);
      };
    },
  }),
  // King: he does not hold the fire any more. He is it
  story({
    sky: ['#7a1f1c', '#c2482a', '#f2a648'], bannerAt: 2.9, settleAt: 4.1, shakes: [[1.9, .5, 14]], bursts: [[1.9, 300, 480, EMBER]], flashes: [1.9],
    build() {
      const lizard = (s, x, y, k) => { s.line(many(14, i => { const a = i * .42; return [x + Math.cos(a) * 30 * k, y + Math.sin(a) * 30 * k]; }), '#1d1620', 9 * k); s.disc(x + 30 * k, y - 6 * k, 10 * k, '#1d1620', 8 * k); };
      const seat = throne('#d98a2c', '#7a1f1c', (s, m) => { lizard(s, m - 66, 150, 1); lizard(s, m + 60, 150, 1); lizard(s, m, 84, .8); }, { w: 370, h: 600, arch: false });
      const base = piece(s => { ground(s, [[0, 760], [600, 754]], '#5a2420'); ground(s, [[0, 812], [600, 812]], '#8f7a6a'); }, 11);
      const king = sitter({ h: 460, robe: '#c23a2c', trim: C.gold, cape: '#e8a83c', hair: '#8a3a1c', beard: '#a8482a', hat: 'crown', collar: '#3f6a4a', dots: '#7a1f1c', smile: 0 });
      const pet = prop(150, 60, s => { s.line([[8, 44], [36, 30], [64, 40], [96, 28]], '#e8842a', 12); s.disc(114, 26, 18, '#e8842a', 11); s.disc(121, 21, 3, C.dark); for (const x of [48, 88]) s.line([[x, 34], [x - 8, 54]], '#e8842a', 6); }, 4);
      return (g, u) => {
        const lit = on(u, 1.8, .4); rays(g, 300, 420, u * .1, `rgba(255,214,140,${.1 + .14 * lit})`); g.drawImage(base, 0, 0);
        // a wall of flame stands up behind him and stays exactly where he wants it
        many(11, i => flame(g, 20 + i * 56, 790, (2.6 + Math.sin(i * 1.7) * .7) * lit * (1 + Math.sin(u * 3 + i) * .06), u, i * 1.7));
        const y = lerp(560, 0, go(u, .2, .9)); stamp(g, seat, 300, 846 + y, { ay: 1 }); glow(g, 300, 400 + y, 190, '#ffe39a', lit * .6); king(g, 300, 834 + y);
        wand(g, 150, 570 + y, { s: 1.36 }); reach(g, '#c23a2c', 244, 540 + y, 158, 596 + y, 1.1); reach(g, '#c23a2c', 358, 540 + y, 420, 650 + y, 1.1); flame(g, 150, 298 + y, 1.5 * lit, u, 3); glow(g, 150, 270 + y, 110, '#ffd98a', lit * .8);
        stamp(g, pet, 470 + Math.sin(u * .5) * 40, 838, { a: Math.sin(u * 9) * .04, sx: Math.cos(u * .5) > 0 ? 1 : -1, alpha: on(u, 2.2) }); embers(g, u, 1, 40);
      };
    },
  }),
];
