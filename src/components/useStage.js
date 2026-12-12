import { useEffect, useState } from 'react';

// Room for the three panels side by side. Narrow screens stack them instead.
const measure = () => ({
  wide: window.innerWidth >= 900,
  width: Math.min(window.innerWidth - 40, 1640),
  height: Math.max(window.innerHeight - 76, 420),
});

export function useStage() {
  const [stage, setStage] = useState(measure);
  useEffect(() => {
    const update = () => setStage(measure());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return stage;
}
