// The night the whole game lives under: stars, a moon, a passing comet and paper mountains.
const at = i => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
const STARS = Array.from({ length: 110 }, (_, i) => ({
  left: `${at(i + 1) * 100}%`, top: `${at(i + 200) * 72}%`, size: [2, 2, 3, 5][Math.floor(at(i + 400) * 4)],
  delay: `${-at(i + 600) * 6}s`, time: `${3 + at(i + 800) * 4}s`,
}));

export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      {STARS.map((s, i) => <i key={i} style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay, animationDuration: s.time }} />)}
      <b className="comet" />
      <span className="moon" />
      <svg viewBox="0 0 1366 200" preserveAspectRatio="none">
        <path className="far" d="M0 110 L160 30 L300 100 L520 6 L720 92 L930 22 L1110 98 L1260 40 L1366 96 V200 H0Z" />
        <path className="near" d="M0 150 Q300 70 520 160 T1000 140 T1366 120 V200 H0Z" />
      </svg>
    </div>
  );
}
