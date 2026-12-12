// Paper star lanterns hanging on threads, cut and folded like the cards.
const POINTS = 8;
const at = (i, r) => { const a = i * Math.PI / POINTS - Math.PI / 2; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; };
const HANGING = [
  { left: '6%', drop: 200, size: 92, delay: 0 },
  { left: '14%', drop: 88, size: 54, delay: -2.1 },
  { left: '86%', drop: 260, size: 66, delay: -3.4 },
  { left: '94%', drop: 170, size: 80, delay: -1.2 },
];

export function Lanterns() {
  return (
    <div className="lanterns" aria-hidden="true">
      {HANGING.map(l => (
        <span key={l.left} style={{ left: l.left, '--drop': `${l.drop}px`, '--size': `${l.size}px`, animationDelay: `${l.delay}s` }}>
          <svg viewBox="-50 -50 100 100">
            {Array.from({ length: POINTS * 2 }, (_, i) => {
              const long = k => (k % 2 ? 17 : k % 4 ? 34 : 48);
              // each side of a point is its own fold, one lit and one in shade
              return <path key={i} d={`M0,0 L${at(i, long(i))} L${at(i + 1, long(i + 1))}Z`} fill={i % 2 ? '#e8a93c' : '#ffe39a'} />;
            })}
            <circle r="9" fill="#fff6d0" />
          </svg>
        </span>
      ))}
    </div>
  );
}
