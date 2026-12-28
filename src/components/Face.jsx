import { useEffect, useRef, useState } from 'react';
import { faceUrl, hasFace } from '../summon/faces';

// Pictures are painted in the browser, one per turn, so the page is usable while they arrive.
const queue = [];
let busy = false;
function paintNext() {
  const job = queue.shift();
  if (!job) { busy = false; return; }
  job();
  setTimeout(paintNext, 0);
}

// A picture is only painted once it is on the screen, or about to be.
export function Face({ id, alt = '', className }) {
  const [url, setUrl] = useState(() => (hasFace(id) ? faceUrl(id) : null)), img = useRef(null);
  useEffect(() => {
    if (hasFace(id)) { setUrl(faceUrl(id)); return undefined; }
    const job = () => setUrl(faceUrl(id));
    const ask = () => { if (queue.includes(job)) return; queue.push(job); if (!busy) { busy = true; setTimeout(paintNext, 0); } };
    const near = globalThis.IntersectionObserver && new IntersectionObserver(seen => {
      if (seen.at(-1).isIntersecting) ask();
      else { const i = queue.indexOf(job); if (i >= 0) queue.splice(i, 1); } // scrolled past before its turn came
    }, { rootMargin: '300px' });
    if (near) near.observe(img.current); else ask();
    return () => { near?.disconnect(); const i = queue.indexOf(job); if (i >= 0) queue.splice(i, 1); };
  }, [id]);
  return <img ref={img} className={[className, url ? 'painted' : 'blank'].filter(Boolean).join(' ')} src={url ?? undefined} alt={alt} />;
}
