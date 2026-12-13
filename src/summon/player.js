// Runs one card's show: back, flip, hold, the card's own act, name banner.
import { W, H, clamp, dusk, banner, drawCard } from './paper';

const FLIP = 0.7, ACT = 1.2, PLAIN_BANNER = 0.4, STALE = 0.25;
const JOLT = 0.6, REACH = 7; // the shake as a scene bursts out: how long, and how far in pixels

// Events that are due now. Ones missed by more than a moment are dropped so sounds never pile up.
export function dueEvents(events, fired, u) {
  const out = [];
  for (const e of events) {
    if (fired.has(e) || u < e.at) continue;
    fired.add(e);
    if (u - e.at <= STALE) out.push(e);
  }
  return out;
}

export function createPlayer(canvas, { card, summon, face, settings, sound,
  onFinished, hold = 2.5, // called once the show has settled and had a moment to be enjoyed
  now = () => performance.now(), raf = f => requestAnimationFrame(f), caf = id => cancelAnimationFrame(id) }) {
  const g = canvas.getContext('2d');
  const label = `${card.numeral}  ${card.name}`;
  let start = null, frameId = null, previous = 0, gentle = false, revealed = false, dead = false, visible = true, pausedAt = null, bits = [], told = false;
  const fired = new Set();

  const seconds = () => ((pausedAt ?? now()) - start) / 1000;
  const endsAt = () => (summon ? ACT + summon.settleAt : FLIP + PLAIN_BANNER);
  const phase = () => {
    if (start === null) return 'back';
    const t = seconds();
    return t >= endsAt() ? 'done' : summon && t >= ACT ? 'act' : 'flip';
  };

  function setSettings(s) { gentle = s.lessShake; sound.setMuted(s.mute); }

  let dt = 0;
  const fx = {
    sound: (name, arg) => sound.play(name, arg),
    shake(q) { if (!gentle && q > 0) g.translate((Math.random() - 0.5) * q, (Math.random() - 0.5) * q); },
    flash(age, len) { if (age >= 0 && age < len && !gentle) { g.fillStyle = `rgba(255,255,255,${0.8 * (1 - age / len)})`; g.fillRect(-40, -40, 680, 980); } },
    footing(x, y, w, h, image = face) { drawCard(g, x, y, w, h, 1, image, label); },
    spray(x, y, n, speed, lift, colours, size = 14) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, v = speed * (0.2 + Math.random());
        bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - lift, a, va: (Math.random() - 0.5) * 12, w: size * (0.4 + Math.random()), h: size * (0.3 + Math.random() * 0.5), colour: colours[i % colours.length], life: 1 + Math.random() * 1.6 });
      }
    },
    particles(gravity) {
      bits = bits.filter(b => (b.life -= dt) > 0);
      for (const b of bits) {
        b.vy += gravity * dt; b.vx *= 0.985; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
        g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.globalAlpha = Math.min(1, b.life); g.fillStyle = b.colour; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore();
      }
    },
  };

  // The whole card moves on the page, not the picture inside it, so no bare edges show.
  function jolt(u) {
    if (!canvas.style) return;
    const left = summon && !gentle && u >= 0 && u < JOLT ? 1 - u / JOLT : 0;
    canvas.style.translate = left ? `${(Math.sin(u * 70 + 1) * REACH * left).toFixed(1)}px ${(Math.sin(u * 93) * REACH * .6 * left).toFixed(1)}px` : '';
  }

  function render() {
    const t = start === null ? -1 : seconds();
    jolt(t - ACT);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    if (!summon || t < ACT) {
      dusk(g, '#2b2455', '#0d0a1c');
      drawCard(g, 300, 450, 320, 510, t < 0 ? 0 : clamp(t / FLIP), face, label);
      if (t < 0) { g.font = '28px Marcellus, Georgia, serif'; g.textAlign = 'center'; g.fillStyle = '#f7e7b5'; g.fillText('Tap the card', 300, 830); }
      else if (!summon && t > FLIP + PLAIN_BANNER) banner(g, t - FLIP - PLAIN_BANNER, card.name, card.keywords);
    } else {
      const u = t - ACT;
      summon.draw(g, u, fx);
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (u > summon.bannerAt) banner(g, u - summon.bannerAt, card.name, card.keywords);
    }
  }

  // a summon keeps moving until it is paused; a card without one has nothing left to move
  const moving = () => start !== null && pausedAt === null && (!!summon || seconds() < endsAt() + 1);
  const schedule = () => { if (visible && !dead && frameId === null && moving()) frameId = raf(tick); };

  function tick() {
    frameId = null;
    const time = now(), t = seconds();
    dt = Math.min(0.05, (time - previous) / 1000); previous = time;
    if (!revealed && t >= FLIP) { revealed = true; if (t - FLIP <= STALE) sound.play('reveal'); }
    if (summon && t >= ACT) {
      for (const e of dueEvents(summon.events, fired, t - ACT)) e.run(fx);
      sound.advance(t - ACT);
    }
    render();
    schedule();
    if (!told && t >= endsAt() + hold) { told = true; onFinished?.(); }
  }

  function halt() {
    if (frameId !== null) caf(frameId);
    frameId = null; bits = []; pausedAt = null; fired.clear(); sound.stop(); jolt(-1);
  }

  setSettings(settings);
  render();
  return {
    phase, setSettings,
    paused: () => pausedAt !== null,
    pause() {
      if (dead || start === null || pausedAt !== null) return;
      pausedAt = now(); if (frameId !== null) caf(frameId); frameId = null; sound.pause(); jolt(-1);
    },
    resume() {
      if (pausedAt === null) return;
      start += now() - pausedAt; pausedAt = null; previous = now(); sound.resume(); schedule();
    },
    play() {
      if (dead) return;
      halt(); revealed = false; told = false; start = previous = now();
      sound.rewind(0);
      sound.play('flip'); // made inside the tap, or phones block the audio
      schedule();
    },
    skip() {
      if (dead) return;
      halt(); revealed = true; told = false;
      summon?.events.forEach(e => fired.add(e));
      previous = now(); start = previous - (endsAt() + 0.7) * 1000;
      sound.unlock();
      if (summon) sound.rewind(summon.settleAt + .7);
      render();
      schedule();
    },
    // nothing is redrawn while the card is scrolled out of sight
    setVisible(value) {
      visible = value;
      if (!value) { if (frameId !== null) caf(frameId); frameId = null; }
      else { previous = now(); schedule(); }
    },
    destroy() { halt(); dead = true; },
  };
}
