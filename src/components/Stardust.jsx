import { useEffect, useRef } from 'react';

const COLOURS = ['#fff3c4', '#ffd976', '#e8b844', '#f7a8b8'];

// Gold dust behind the pointer and a burst where you tap. Sparks already in the air finish
// falling after the home page has gone.
export function Stardust({ active }) {
  const canvas = useRef(null), on = useRef(active);
  on.current = active;

  useEffect(() => {
    const g = canvas.current.getContext('2d');
    if (!g || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let bits = [], frame = null, last = 0;
    const size = () => { canvas.current.width = window.innerWidth; canvas.current.height = window.innerHeight; };
    const spark = (x, y, speed, r) => {
      const a = Math.random() * 6.283, v = speed * (.3 + Math.random());
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: r * (.5 + Math.random()), life: .6 + Math.random() * .7, colour: COLOURS[bits.length % COLOURS.length] });
      if (bits.length > 260) bits.shift();
    };
    const draw = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      g.clearRect(0, 0, canvas.current.width, canvas.current.height);
      bits = bits.filter(b => (b.life -= dt) > 0);
      for (const b of bits) {
        b.vy += 90 * dt; b.vx *= .96; b.x += b.vx * dt; b.y += b.vy * dt;
        const r = b.r * Math.min(1, b.life * 2);
        // a four-pointed twinkle
        g.globalAlpha = Math.min(1, b.life); g.fillStyle = b.colour; g.beginPath();
        g.moveTo(b.x, b.y - r * 2.4);
        g.quadraticCurveTo(b.x, b.y, b.x + r * 2.4, b.y); g.quadraticCurveTo(b.x, b.y, b.x, b.y + r * 2.4);
        g.quadraticCurveTo(b.x, b.y, b.x - r * 2.4, b.y); g.quadraticCurveTo(b.x, b.y, b.x, b.y - r * 2.4);
        g.fill();
      }
      frame = bits.length ? requestAnimationFrame(draw) : null;
    };
    const run = () => { if (frame === null) { last = performance.now(); frame = requestAnimationFrame(draw); } };
    const move = e => { if (on.current && e.pointerType !== 'touch') { spark(e.clientX, e.clientY, 22, 1.8); run(); } };
    const burst = e => { if (on.current) { for (let i = 0; i < 34; i++) spark(e.clientX, e.clientY, 170, 2.8); run(); } };
    size();
    window.addEventListener('resize', size);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', burst);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', size);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', burst);
    };
  }, []);

  return <canvas ref={canvas} className="stardust" aria-hidden="true" />;
}
