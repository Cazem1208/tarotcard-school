import { useEffect, useState } from 'react';

// Room for the three panels side by side. Narrow screens stack them instead.
// `side` and `top` are what else is on the screen: by default the bar above and the road below.
const measure = (side, top) => ({
  wide: window.innerWidth >= 900,
  width: Math.min(window.innerWidth - 40 - side, 1640),
  height: Math.max(window.innerHeight - top, 420),
});

export function useStage({ side = 0, top = 116 } = {}) {
  const [stage, setStage] = useState(() => measure(side, top));
  useEffect(() => {
    const update = () => setStage(measure(side, top));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [side, top]);
  return stage;
}
