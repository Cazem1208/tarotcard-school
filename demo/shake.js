// Four ways to tremble and burst, played on the real cards. A preview only: the game is not changed.
import './shake.css';
import { CARDS } from '../src/data/cards';
import { createPlayer } from '../src/summon/player';
import { createSound } from '../src/summon/sound';
import { SCORES } from '../src/summon/audio/scores';
import { summonFor } from '../src/summon/index';
import { getFace } from '../src/summon/faces';

// `charge` is how long it trembles (seconds); the card turns over in 0.7 and normally waits 0.5 more.
const STYLES = [
  { key: 'A', name: 'Quick snap', about: 'Short tremble, sharp burst. Adds no waiting.', charge: .5, power: 16, pop: .08, flash: .7 },
  { key: 'B', name: 'Slow charge', about: 'Gathers glowing sparks, then the biggest burst. Waits 0.8s longer.', charge: 1.3, power: 24, pop: .13, flash: .95, sparks: true, rings: 2 },
  { key: 'C', name: 'Heartbeat', about: 'Three thumps, each harder, then burst. Waits 0.9s longer.', charge: 1.4, power: 18, pop: .11, flash: .75, beats: [.15, .6, 1.0] },
  { key: 'D', name: 'Hold your breath', about: 'Trembles, stops dead for a blink, then explodes. Waits 0.6s longer.', charge: 1.08, still: .2, power: 26, pop: .14, flash: 1, rays: true },
];
const FLIP = .75;

const $ = id => document.getElementById(id);
const shaker = $('shaker'), over = $('burst'), g = over.getContext('2d');
let player = null, sound = null, frame = null, muted = false, chosen = null;

function fresh(warp) {
  player?.destroy(); sound?.dispose(); cancelAnimationFrame(frame);
  const card = CARDS[Number($('which').value)], canvas = $('card');
  sound = createSound(); sound.load(SCORES[card.id]);
  // handed only the drawing surface, the player leaves the shaking to this page
  player = createPlayer({ getContext: kind => canvas.getContext(kind) },
    { card, summon: summonFor(card.id), face: getFace(card.id), settings: { mute: muted, lessShake: false }, sound, ...(warp && { now: warp }) });
  shaker.style.transform = ''; shaker.style.filter = ''; $('flash').style.opacity = 0;
  g.clearRect(0, 0, over.width, over.height);
}

function play(style) {
  chosen = style;
  for (const b of $('choices').children) b.setAttribute('aria-pressed', b.dataset.key === style.key);
  let began = performance.now();
  const extra = style.charge - .5, burstAt = FLIP + style.charge - .05;
  // the player's clock stands still while the card charges up
  fresh(() => { const t = (performance.now() - began) / 1000; return 1000 * (t < FLIP ? t : t < FLIP + extra ? FLIP : t - extra); });
  began = performance.now(); // painting a new card takes a moment, which must not eat the build-up
  player.play();

  over.width = over.clientWidth * devicePixelRatio; over.height = over.clientHeight * devicePixelRatio;
  const W = over.width, H = over.height, cx = W / 2, cy = H / 2, cw = W / 1.7, ch = H / 1.5;
  const scraps = Array.from({ length: 90 }, () => {
    const a = Math.random() * 6.283, v = .5 + Math.random();
    return { a, v, spin: Math.random() * 8, size: (3 + Math.random() * 7) * devicePixelRatio, colour: ['#fff3c4', '#e8b844', '#f4ecd8', '#c9506a'][Math.floor(Math.random() * 4)] };
  });

  const tick = () => {
    const t = (performance.now() - began) / 1000, u = t - burstAt, k = Math.max(0, Math.min(1, (t - FLIP) / style.charge));
    let x = 0, y = 0, s = 1, turn = 0, glow = 0;
    g.clearRect(0, 0, W, H);

    if (t >= FLIP && u < 0) {                                  // building up
      let amp = .5 + 3.5 * k * k;
      if (style.beats) amp = style.beats.reduce((sum, at, i) => { const d = t - FLIP - at; return d >= 0 && d < .2 ? (i + 1) * 2.2 * (1 - d / .2) : sum; }, .3);
      if (style.still && u > -style.still) amp = 0;
      x = Math.sin(t * 91) * amp; y = Math.sin(t * 117 + 2) * amp * .7; turn = Math.sin(t * 73) * amp * .12;
      s = 1 + (style.beats ? (amp > .3 ? amp * .006 : 0) : .035 * k * k) - (style.still && u > -style.still ? .03 : 0);
      glow = style.still && u > -style.still ? 0 : k;
      if (style.sparks) for (let i = 0; i < 46; i++) {          // light drawn in toward the card
        const p = (i * .137 + t * (1 + k)) % 1, a = i * 2.4, far = (1 - p) * W * .48 + cw * .2;
        g.globalAlpha = k * p; g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(cx + Math.cos(a) * far, cy + Math.sin(a) * far * 1.3, 3 * devicePixelRatio, 0, 6.283); g.fill();
      }
    } else if (u >= 0) {                                       // the burst
      const fade = Math.max(0, 1 - u / .6);
      x = Math.sin(u * 88 + 1) * style.power * fade * fade; y = Math.sin(u * 109) * style.power * .7 * fade * fade; turn = Math.sin(u * 61) * style.power * .09 * fade * fade;
      s = 1 + style.pop * (u < .07 ? u / .07 : Math.max(0, 1 - (u - .07) / .35) ** 2);
      glow = fade;
      for (let r = 0; r < (style.rings ?? 1); r++) {             // shock wave
        const q = (u - r * .13) / .55;
        if (q < 0 || q > 1) continue;
        g.globalAlpha = 1 - q; g.strokeStyle = '#fff3c4'; g.lineWidth = (18 * (1 - q) + 2) * devicePixelRatio;
        g.beginPath(); g.ellipse(cx, cy, cw * (.45 + q * .42), ch * (.45 + q * .3), 0, 0, 6.283); g.stroke();
      }
      if (style.rays && u < .5) for (let i = 0; i < 14; i++) {
        const a = i * 6.283 / 14 + .2, far = W * (.35 + u);
        g.globalAlpha = (1 - u / .5) * .8; g.fillStyle = '#fff3c4';
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - .05) * far, cy + Math.sin(a - .05) * far); g.lineTo(cx + Math.cos(a + .05) * far, cy + Math.sin(a + .05) * far); g.fill();
      }
      for (const p of scraps) {                                  // torn paper thrown from the edges
        const life = 1 - u / 1.1;
        if (life <= 0) break;
        const go = 1 - Math.exp(-u * 4), px = cx + Math.cos(p.a) * (cw * .46 + go * cw * .34 * p.v), py = cy + Math.sin(p.a) * (ch * .46 + go * ch * .2 * p.v) + u * u * 140 * devicePixelRatio;
        g.save(); g.globalAlpha = life; g.translate(px, py); g.rotate(p.a + u * p.spin); g.fillStyle = p.colour; g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); g.restore();
      }
    }
    g.globalAlpha = 1;
    shaker.style.transform = `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${s})`;
    shaker.style.filter = glow ? `drop-shadow(0 0 ${14 + 30 * glow}px rgba(255, 214, 120, ${.35 + .6 * glow}))` : '';
    $('flash').style.opacity = u >= 0 && u < .28 ? style.flash * (1 - u / .28) : 0;
    if (u < 1.2) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}

for (const c of CARDS) $('which').add(new Option(`${c.numeral} ${c.name}`, c.id));
$('which').value = 16;
$('which').onchange = () => fresh();
for (const style of STYLES) {
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.key = style.key; b.setAttribute('aria-pressed', 'false');
  b.innerHTML = `${style.key}. ${style.name}<span>${style.about}</span>`;
  b.onclick = () => play(style);
  $('choices').append(b);
}
$('card').onclick = () => play(chosen ?? STYLES[0]);
$('mute').onclick = () => { muted = !muted; $('mute').setAttribute('aria-pressed', muted); player.setSettings({ mute: muted, lessShake: false }); };
document.fonts.ready.then(() => fresh());
