// Every instrument and effect is built here from Web Audio. There are no sound files.
// `k` is the kit of one audio context: the two buses, the echo, and the two basic sources.

export const hz = m => 440 * Math.pow(2, (m - 69) / 12);

export function createKit(ac, out) {
  const squash = ac.createDynamicsCompressor();
  squash.threshold.value = -18; squash.ratio.value = 12; squash.attack.value = .002; squash.release.value = .25;
  out.connect(squash); squash.connect(ac.destination);

  const rate = ac.sampleRate;
  const noise = ac.createBuffer(1, rate * 4, rate);
  const n = noise.getChannelData(0);
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;

  // a short hall: noise that dies away
  const echo = ac.createConvolver(), tail = ac.createBuffer(2, Math.ceil(rate * 2.2), rate);
  for (let c = 0; c < 2; c++) { const d = tail.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }
  echo.buffer = tail;
  const wet = ac.createGain(); wet.gain.value = .35; echo.connect(wet); wet.connect(out);

  const music = ac.createGain(); music.gain.value = .62; music.connect(out);
  const fx = ac.createGain(); fx.gain.value = 1; fx.connect(out);

  // the loudness of one note: up, hold, fade
  function env(t, dur, vol, attack = .02, release = .3, bus = fx, room = .2) {
    const g = ac.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.setValueAtTime(vol, t + Math.max(attack, dur - release));
    g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(attack + .02, dur));
    g.connect(bus);
    if (room) { const send = ac.createGain(); send.gain.value = room; g.connect(send); send.connect(echo); }
    return g;
  }
  function filter(type, freq, to, q = 1) {
    const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q; f.connect(to);
    f.frequency.value = freq; return f;
  }
  // a pitched source; `glide` is a list of [seconds after start, frequency]
  function osc(type, freq, t, dur, to, { detune = 0, glide, vibrato, depth = 0 } = {}) {
    const o = ac.createOscillator(); o.type = type; o.detune.value = detune;
    o.frequency.setValueAtTime(freq, t);
    if (glide) for (const [at, f] of glide) o.frequency.exponentialRampToValueAtTime(Math.max(1, f), t + at);
    if (vibrato) {
      const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = vibrato; a.gain.value = depth;
      l.connect(a); a.connect(o.frequency); l.start(t); l.stop(t + dur + .05);
    }
    o.connect(to); o.start(t); o.stop(t + dur + .05);
  }
  function hiss(t, dur, to) {
    const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(to);
    s.start(t, Math.random() * 3); s.stop(t + dur + .05);
  }
  // noise through a moving filter
  function air(t, dur, vol, { type = 'bandpass', from = 800, to = from, q = 1, attack = .02, release = dur * .6, room = .2, bus = fx } = {}) {
    const f = filter(type, from, env(t, dur, vol, attack, release, bus, room), q);
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    hiss(t, dur, f);
  }
  // a simple pitched blip
  function ping(t, freq, dur, vol, { type = 'sine', to, attack = .005, room = .3, bus = fx } = {}) {
    osc(type, freq, t, dur, env(t, dur, vol, attack, dur * .85, bus, room), to ? { glide: [[dur, to]] } : undefined);
  }
  // several partials struck together, for bells and metal
  function struck(t, f, ratios, dur, vol, room = .4, bus = fx) {
    ratios.forEach((r, i) => ping(t, f * r, dur / (1 + i * .5), vol / (1 + i * .8), { room, bus }));
  }
  return { ac, music, fx, env, filter, osc, hiss, air, ping, struck };
}

/* ---- instruments: (kit, midi note, start, seconds, loudness) ---- */
export const VOICES = {
  harp(k, m, t, d, v) { const f = hz(m), len = Math.max(d, 1.1); k.ping(t, f, len, .3 * v, { type: 'triangle', bus: k.music }); k.ping(t, f * 2, len * .5, .1 * v, { bus: k.music }); },
  pluck(k, m, t, d, v) { const lp = k.filter('lowpass', 2600, k.env(t, .45, .24 * v, .004, .42, k.music, .2)); k.osc('sawtooth', hz(m), t, .45, lp); },
  bell(k, m, t, d, v) { k.struck(t, hz(m), [1, 2.76, 5.4], Math.max(d, 1.8), .2 * v, .55, k.music); },
  box(k, m, t, d, v) { k.struck(t, hz(m), [1, 4, 6.8], .9, .2 * v, .45, k.music); },
  flute(k, m, t, d, v) {
    const e = k.env(t, d + .12, .2 * v, .09, .2, k.music, .35);
    k.osc('sine', hz(m), t, d + .12, e, { vibrato: 5.2, depth: hz(m) * .008 }); k.osc('triangle', hz(m) * 2, t, d + .12, k.filter('lowpass', 1800, k.env(t, d + .12, .03 * v, .1, .2, k.music, 0)));
    k.air(t, d, .012 * v, { from: hz(m) * 2, q: 3, attack: .08, bus: k.music });
  },
  strings(k, m, t, d, v) {
    const len = d + .35, lp = k.filter('lowpass', 2000, k.env(t, len, .075 * v, Math.min(.35, d * .4), .45, k.music, .35));
    for (const detune of [-9, 8]) k.osc('sawtooth', hz(m), t, len, lp, { detune, vibrato: 4.6, depth: hz(m) * .004 });
  },
  cello(k, m, t, d, v) {
    const len = d + .3, lp = k.filter('lowpass', 950, k.env(t, len, .19 * v, .18, .35, k.music, .35), 2);
    k.osc('sawtooth', hz(m), t, len, lp, { vibrato: 5, depth: hz(m) * .011 }); k.osc('triangle', hz(m), t, len, lp, { detune: 6 });
  },
  choir(k, m, t, d, v) {
    const len = d + .5, e = k.env(t, len, .09 * v, Math.min(.6, d * .5), .6, k.music, .5);
    for (const [formant, q] of [[750, 4], [1150, 6]]) {
      const bp = k.filter('bandpass', formant, e, q);
      for (const detune of [-10, 10]) k.osc('sawtooth', hz(m), t, len, bp, { detune, vibrato: 5.5, depth: hz(m) * .007 });
    }
  },
  organ(k, m, t, d, v) { const e = k.env(t, d + .2, .075 * v, .06, .25, k.music, .45); [1, 2, 3, 4].forEach((h, i) => k.osc('sine', hz(m) * h, t, d + .2, i ? k.filter('lowpass', 4000, e) : e)); },
  brass(k, m, t, d, v) {
    const len = d + .12, lp = k.filter('lowpass', 500, k.env(t, len, .11 * v, .05, .18, k.music, .25), 1.5);
    lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2600, t + .12); lp.frequency.linearRampToValueAtTime(1500, t + len);
    for (const detune of [-5, 5]) k.osc('sawtooth', hz(m), t, len, lp, { detune });
  },
  pad(k, m, t, d, v) { const len = d + .9, e = k.env(t, len, .09 * v, Math.min(1.2, d * .5), 1, k.music, .5); for (const detune of [-7, 7]) k.osc('triangle', hz(m), t, len, e, { detune }); },
  bass(k, m, t, d, v) { const e = k.env(t, d + .08, .32 * v, .02, .12, k.music, 0); k.osc('triangle', hz(m), t, d + .08, e); k.osc('sine', hz(m) / 2, t, d + .08, e); },
  lead(k, m, t, d, v) { const e = k.env(t, d + .2, .14 * v, .2, .3, k.music, .6); k.osc('sine', hz(m), t, d + .2, e, { vibrato: 6, depth: hz(m) * .018 }); },
  timpani(k, m, t, d, v) { k.ping(t, hz(m) * 1.4, .9, .55 * v, { to: hz(m), room: .35, bus: k.music }); k.air(t, .12, .12 * v, { type: 'lowpass', from: 500, to: 120, bus: k.music }); },
  drum(k, m, t, d, v) { k.ping(t, 130, .22, .6 * v, { to: 45, room: .1, bus: k.music }); },
  tap(k, m, t, d, v) { k.air(t, .09, .2 * v, { from: hz(m), q: 1.5, bus: k.music, room: .15 }); },
};

/* ---- effects: (kit, start, argument) ---- */
const rand = (a, b) => a + Math.random() * (b - a);
const many = (n, f) => { for (let i = 0; i < n; i++) f(i); };

export const SFX = {
  flip(k, t) { k.air(t, .3, .45, { from: 700, to: 3500 }); k.ping(t, 180, .35, .3, { to: 90 }); },
  reveal(k, t) { [392, 494, 587, 784].forEach((f, i) => k.ping(t + i * .11, f, 1.3, .09)); },
  unfold(k, t) { [0, .16, .32, .5].forEach((d, i) => k.air(t + d, .25, .4, { from: 500 + i * 300, to: 2500 + i * 600 })); k.ping(t, 55, 1.3, .14, { type: 'sawtooth', to: 110 }); },
  // a riffle: many cards slapping down, then the deck squared up
  shuffle(k, t) { for (let i = 0; i < 26; i++) k.air(t + i * .032 + rand(0, .01), .03, .16 + rand(0, .1), { from: rand(1600, 3800), q: 1.2, room: .08 }); [0, .14].forEach(d => k.air(t + .95 + d, .08, .3, { type: 'lowpass', from: 900, to: 200 })); },
  // a deck picked up: a few cards fanning under a thumb, then tapped square on the table
  deck(k, t) { for (let i = 0; i < 12; i++) k.air(t + i * .024, .035, .3 - i * .012, { from: 1500 + i * 220, q: 1.4, room: .08 }); [.34, .46].forEach(d => { k.air(t + d, .07, .4, { type: 'lowpass', from: 1100, to: 220 }); k.ping(t + d, 170, .09, .22, { to: 80, room: .1 }); }); },
  // one page of a heavy book turning over
  page(k, t) { k.air(t, .45, .3, { from: 900, to: 4200, q: .7, attack: .16 }); k.air(t + .28, .2, .22, { from: 3200, to: 800, q: .8 }); k.ping(t + .46, 140, .16, .2, { to: 60, room: .2 }); },
  // a card brushing past another
  slide(k, t) { k.air(t, .13, .13, { from: 2400, to: 4600, q: 1.6, attack: .04, room: .1 }); },
  whoosh(k, t) { k.air(t, .55, .35, { from: 300, to: 3200, q: 1.2, attack: .25 }); },
  sparkle(k, t) { many(9, i => k.ping(t + i * .06, rand(1800, 4200), .5, .05, { room: .7 })); },
  chime(k, t, notes) { notes.forEach((f, i) => k.ping(t + i * .09, f, 1.8, .1, { room: .5 })); },
  slam(k, t) { k.ping(t, 120, 1.4, .7, { to: 28, room: .3 }); k.air(t, .9, .8, { type: 'lowpass', from: 260, to: 50 }); },
  boom(k, t) { k.ping(t, 80, 1.8, .6, { to: 30, room: .5 }); k.air(t, .5, .5, { type: 'lowpass', from: 700, to: 80 }); },
  thunk(k, t, p = .5) { k.ping(t, 150 + p * 190, .14, .24, { type: 'triangle', to: 60 + p * 80, room: .1 }); k.air(t, .06, .25, { from: 900, to: 400 }); },
  thunder(k, t) { k.air(t, .25, .9, { from: 4000, to: 900 }); k.ping(t + .03, 150, 2.2, .75, { to: 24, room: .4 }); k.air(t + .05, 2.6, .9, { type: 'lowpass', from: 400, to: 40, room: .5 }); [.5, .75, 1.1].forEach(d => k.ping(t + d, 80, .5, .35, { to: 35 })); },
  rumble(k, t) { k.ping(t, 42, 1.6, .14, { type: 'sawtooth', to: 34, attack: .3 }); k.air(t, 1.8, .65, { type: 'lowpass', from: 120, to: 60, attack: .5 }); },

  // weather and water
  wind(k, t, p = 1) { k.air(t, 5.5, .16 * p, { from: rand(280, 420), to: rand(600, 900), q: 2.5, attack: 2.2, release: 2.4, room: .3 }); },
  rain(k, t) { k.air(t, 4.6, .09, { type: 'highpass', from: 2600, to: 3200, attack: .8, release: .8 }); many(14, i => k.air(t + rand(0, 4.2), .04, .12, { from: rand(1500, 5000), q: 4 })); },
  waves(k, t) { k.air(t, 4.5, .14, { type: 'lowpass', from: 250, to: 900, attack: 2, release: 2.2, room: .3 }); },
  drip(k, t) { k.ping(t, rand(700, 1000), .14, .14, { to: rand(1700, 2200), room: .8 }); },
  bubble(k, t) { many(6, i => k.ping(t + i * rand(.05, .13), rand(220, 420), .09, .1, { to: rand(600, 900) })); },
  pour(k, t) { k.air(t, 3.4, .06, { from: 1400, to: 2200, q: 1.5, attack: .5, release: 1 }); many(34, i => k.ping(t + i * .09 + rand(0, .05), rand(500, 1500), .08, .035, { to: rand(900, 2400), room: .4 })); },
  splash(k, t) { k.air(t, .5, .3, { from: 2200, to: 500, q: .8 }); many(5, i => k.ping(t + .1 + i * .06, rand(600, 1200), .1, .06, { to: 1800 })); },
  fire(k, t) { k.air(t, 4.4, .12, { type: 'lowpass', from: 420, to: 380, attack: .7, release: 1 }); many(26, i => k.air(t + rand(0, 4), rand(.012, .035), rand(.08, .3), { type: 'highpass', from: rand(1800, 4500), room: .1 })); },

  // creatures
  roar(k, t) {
    const len = 1.9, out = k.env(t, len, .52, .18, .8, k.fx, .35);
    const throat = k.filter('lowpass', 900, out, 3);
    throat.frequency.setValueAtTime(350, t); throat.frequency.linearRampToValueAtTime(1100, t + .45); throat.frequency.exponentialRampToValueAtTime(260, t + len);
    // the rattle in the throat: the sound pulses about thirty times a second
    const rattle = k.ac.createGain(); rattle.gain.value = .65; rattle.connect(throat);
    const pulse = k.ac.createGain(); pulse.gain.value = .35; pulse.connect(rattle.gain);
    k.osc('sine', 31, t, len, pulse, { glide: [[len, 22]] });
    for (const [f, detune] of [[92, 0], [92, 18], [61, -12]]) k.osc('sawtooth', f, t, len, rattle, { detune, glide: [[.4, f * 1.45], [1, f * 1.1], [len, f * .6]] });
    k.air(t, len, .4, { from: 420, to: 250, q: 1.4, attack: .2, release: .8 });
    k.air(t + .08, 1.2, .18, { from: 1100, to: 600, q: 2, attack: .2 });
  },
  growl(k, t) { const lp = k.filter('lowpass', 320, k.env(t, 1.1, .3, .2, .5, k.fx, .2), 4); k.osc('sawtooth', 58, t, 1.1, lp, { vibrato: 24, depth: 14, glide: [[1.1, 46]] }); k.air(t, 1.1, .14, { from: 250, to: 200, q: 3, attack: .2 }); },
  purr(k, t) { many(34, i => k.air(t + i * .048, .04, .2 * Math.sin(Math.PI * (i + 1) / 36), { type: 'lowpass', from: 190, to: 110, room: 0 })); },
  howl(k, t, p = 1) {
    const f = 330 * p, len = 2.6, e = k.env(t, len, .15, .35, 1, k.fx, .8), lp = k.filter('lowpass', 1400, e);
    const shape = { glide: [[.5, f * 1.75], [1.7, f * 1.65], [len, f * 1.1]], vibrato: 5.5, depth: 8 };
    k.osc('triangle', f, t, len, lp, shape); k.osc('sine', f * 1.004, t, len, e, shape);
  },
  bark(k, t, p = 1) { [0, .22].forEach(d => { const bp = k.filter('bandpass', 950 * p, k.env(t + d, .14, .7, .008, .1, k.fx, .25), 2); k.osc('sawtooth', 420 * p, t + d, .14, bp, { glide: [[.04, 620 * p], [.14, 260 * p]] }); k.air(t + d, .08, .2, { from: 1200 * p, q: 2 }); }); },
  neigh(k, t) {
    const len = 1.3, bp = k.filter('bandpass', 1500, k.env(t, len, .42, .05, .6, k.fx, .3), 1.6);
    k.osc('sawtooth', 720, t, len, bp, { glide: [[.18, 1250], [.55, 900], [len, 420]], vibrato: 13, depth: 110 });
    k.air(t + 1.05, .35, .3, { from: 600, to: 300, q: 1 });
  },
  // one stride: clip-clop, clip-clop
  hooves(k, t, p = 1) { [0, .12, .34, .46].forEach((d, i) => { k.ping(t + d, i % 2 ? 620 : 780, .07, .2 * p, { to: 260, room: .2 }); k.air(t + d, .045, .3 * p, { from: 1500, q: 3 }); k.ping(t + d, 120, .08, .22 * p, { to: 60, room: .1 }); }); },
  snort(k, t) { k.air(t, .25, .3, { from: 700, to: 350, q: 1.5 }); k.air(t + .3, .2, .22, { from: 650, to: 300, q: 1.5 }); },
  birds(k, t) { many(5, i => { const d = i * .16 + rand(0, .08), f = rand(2400, 3600); k.ping(t + d, f, .09, .07, { to: f * rand(1.15, 1.5), room: .5 }); k.ping(t + d + .08, f * 1.3, .06, .045, { to: f * .9, room: .5 }); }); },
  crickets(k, t) { many(4, j => many(3, i => k.ping(t + j * .55 + i * .045, 4300, .03, .028, { room: .4 }))); },
  frog(k, t) { [0, .26].forEach(d => { const bp = k.filter('bandpass', 600, k.env(t + d, .18, .3, .01, .1, k.fx, .3), 3); k.osc('square', 150, t + d, .18, bp, { glide: [[.18, 110]], vibrato: 38, depth: 40 }); }); },
  flap(k, t) { many(4, i => k.air(t + i * .2, .14, .2, { type: 'lowpass', from: 900, to: 250, attack: .05 })); },
  hiss(k, t) { k.air(t, 1.1, .1, { type: 'highpass', from: 4200, to: 5200, attack: .2 }); },

  // people and objects
  steps(k, t, p = 1) { many(4, i => { k.air(t + i * .34, .09, .22 * p, { type: 'lowpass', from: 800, to: 200 }); k.ping(t + i * .34, 110, .09, .14 * p, { to: 60, room: .1 }); }); },
  snow(k, t) { many(3, i => many(7, j => k.air(t + i * .5 + j * .018, .03, rand(.08, .2), { from: rand(1800, 3800), q: 2, room: .1 }))); },
  shing(k, t) { k.air(t, .5, .2, { type: 'highpass', from: 3000, to: 8000 }); k.struck(t, 1900, [1, 1.48, 2.31, 3.17], 1.1, .08); },
  clink(k, t, p = 1) { k.struck(t, 1250 * p, [1, 1.51, 2.67], .5, .14); },
  coin(k, t) { k.struck(t, 1975, [1, 1.34], .25, .12); k.struck(t + .08, 2637, [1, 1.34], .6, .12); },
  chain(k, t) { many(14, i => k.struck(t + i * .045 + rand(0, .02), rand(900, 2600), [1, 1.7, 2.9], .12, .07, .2)); },
  creak(k, t) { const bp = k.filter('bandpass', 700, k.env(t, .9, .3, .2, .3, k.fx, .25), 6); k.osc('sawtooth', 62, t, .9, bp, { glide: [[.45, 95], [.9, 55]] }); },
  stone(k, t) { k.air(t, .8, .35, { from: 320, to: 150, q: 2.5, attack: .1 }); many(6, i => k.air(t + rand(0, .7), .05, .2, { type: 'lowpass', from: 700 })); },
  crumble(k, t) { many(22, i => { const d = rand(0, 1.6); k.air(t + d, rand(.05, .18), rand(.15, .45) * (1 - d / 2), { type: 'lowpass', from: rand(300, 1400), to: 100 }); }); },
  tick(k, t, p = 1) { k.ping(t, 1600 * p, .035, .16, { type: 'square', to: 600, room: .2 }); },
  heart(k, t) { [0, .24].forEach((d, i) => k.ping(t + d, 70, .24, .55 - i * .15, { to: 38, room: .1 })); },
  toll(k, t, p = 1) { k.struck(t, 146 * p, [1, 2, 2.4, 3, 4.2, 5.4], 4.5, .2, .6); },
  trumpet(k, t) {
    [[0, 67, .16], [.18, 67, .16], [.36, 67, .16], [.56, 72, .5], [1.1, 67, .2], [1.34, 76, 1.3]].forEach(([d, m, len]) => {
      const lp = k.filter('lowpass', 3200, k.env(t + d, len + .1, .17, .03, .12, k.fx, .45), 3);
      for (const detune of [-4, 4]) k.osc('sawtooth', hz(m), t + d, len + .1, lp, { detune, vibrato: 5.5, depth: len > .4 ? 7 : 0 });
    });
  },
  firework(k, t, p = 1) { k.ping(t, 600 * p, .55, .06, { to: 2200 * p }); k.ping(t + .55, 110, .7, .4, { to: 40, room: .5 }); k.air(t + .55, .3, .35, { from: 1800, to: 500, q: .6 }); many(22, i => k.air(t + .65 + rand(0, .9), .03, rand(.05, .18), { type: 'highpass', from: rand(3000, 6000), room: .5 })); },
  flame(k, t) { k.air(t, .8, .4, { type: 'lowpass', from: 200, to: 2400, attack: .3 }); },
};
