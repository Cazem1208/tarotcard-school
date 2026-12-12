// All sounds are made in the browser with Web Audio; there are no sound files.
export function createSound() {
  let ac = null, out = null, muted = false;

  function ready() {
    if (!ac) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return false;
      ac = new Audio();
    }
    ac.resume();
    if (!out) { out = ac.createGain(); out.gain.value = muted ? 0 : 0.8; out.connect(ac.destination); }
    return true;
  }
  function tone(f, to, at, len, type, vol) {
    const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(0.001, t); v.gain.exponentialRampToValueAtTime(vol, t + 0.03); v.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(v).connect(out); o.start(t); o.stop(t + len);
  }
  function hiss(at, len, from, to, vol) {
    const buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at;
    s.buffer = buf; f.type = 'bandpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.value = vol; s.connect(f).connect(v).connect(out); s.start(t);
  }

  const cues = {
    flip() { hiss(0, 0.3, 700, 3500, 0.5); tone(180, 90, 0.35, 0.25, 'sine', 0.3); },
    reveal() { [392, 494, 587, 784].forEach((f, i) => tone(f, f, i * 0.11, 1.3, 'sine', 0.09)); },
    unfold() { [0, 0.16, 0.32, 0.5].forEach((d, i) => hiss(d, 0.25, 500 + i * 300, 2500 + i * 600, 0.45)); tone(55, 110, 0, 1.3, 'sawtooth', 0.12); },
    slam() {
      tone(120, 28, 0, 1.6, 'sine', 0.7); hiss(0, 0.9, 260, 50, 1);
      [146.8, 220, 293.7, 370].forEach(f => { tone(f, f, 0.12, 2, 'sawtooth', 0.05); tone(f * 1.006, f, 0.12, 2, 'sawtooth', 0.04); });
      [0.55, 0.85].forEach(d => tone(90, 40, d, 0.5, 'sine', 0.4));
      [1175, 1568, 2349].forEach((f, i) => tone(f, f, 0.2 + i * 0.09, 1.4, 'triangle', 0.05));
    },
    thunk(p) { tone(150 + p * 190, 60 + p * 80, 0, 0.14, 'triangle', 0.22); hiss(0, 0.06, 900, 400, 0.25); },
    chime(notes) { notes.forEach((f, i) => tone(f, f, i * 0.09, 1.8, 'sine', 0.1)); },
    rumble() { tone(42, 34, 0, 1.6, 'sawtooth', 0.12); hiss(0, 1.5, 120, 60, 0.7); },
    thunder() { hiss(0, 0.25, 4000, 900, 1); tone(150, 24, 0.03, 2.2, 'sine', 0.8); hiss(0.05, 2.2, 400, 40, 1); [0.5, 0.75, 1.1].forEach(d => tone(80, 35, d, 0.5, 'sine', 0.35)); },
    stream() { for (let i = 0; i < 7; i++) hiss(i * 0.45, 0.7, 1400, 2200, 0.07); [392, 494, 587].forEach(f => tone(f, f, 0.2, 3, 'sine', 0.06)); },
  };

  const stop = () => { if (out) { out.disconnect(); out = null; } };
  return {
    play(name, arg) { if (ready()) cues[name](arg); },
    setMuted(value) { muted = value; if (out) out.gain.value = value ? 0 : 0.8; },
    stop,
    dispose() { stop(); ac?.close?.(); ac = null; },
  };
}
