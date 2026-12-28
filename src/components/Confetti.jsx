// Torn paper falling once, for something worth a cheer.
const COLOURS = ['#e8b844', '#c9506a', '#6fb8e0', '#7ab86a', '#f4ecd8'];
const at = i => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => (
        <i key={i} style={{ left: `${at(i + 1) * 100}%`, width: 6 + at(i + 70) * 9, height: 10 + at(i + 140) * 10, background: COLOURS[i % 5], animationDelay: `${at(i + 210) * .7}s`, animationDuration: `${2.2 + at(i + 280) * 1.8}s`, '--sway': `${(at(i + 350) - .5) * 220}px`, '--spin': `${(at(i + 420) - .5) * 1600}deg` }} />
      ))}
    </div>
  );
}
