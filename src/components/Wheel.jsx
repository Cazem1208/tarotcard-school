// The astrology wheel under the cards on the home table.
const GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
const spot = (turn, r) => [300 + Math.cos(turn) * r, 300 + Math.sin(turn) * r];

export function Wheel() {
  return (
    <svg className="wheel" viewBox="0 0 600 600" aria-hidden="true">
      <g fill="none" stroke="#c9a24a">
        <circle cx="300" cy="300" r="296" strokeWidth="2" />
        <circle cx="300" cy="300" r="284" strokeWidth="3" strokeDasharray="2 12" />
        <circle cx="300" cy="300" r="226" strokeWidth="2" />
        <circle cx="300" cy="300" r="212" strokeDasharray="10 9" />
        {GLYPHS.map((_, i) => { const a = i * Math.PI / 6, [x1, y1] = spot(a, 226), [x2, y2] = spot(a, 284); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />; })}
      </g>
      {GLYPHS.map((g, i) => { const [x, y] = spot(i * Math.PI / 6 + Math.PI / 12, 255); return <text key={g} x={x} y={y} fill="#e8c56a" fontSize="30" textAnchor="middle" dominantBaseline="central">{`${g}︎`}</text>; })}
    </svg>
  );
}
