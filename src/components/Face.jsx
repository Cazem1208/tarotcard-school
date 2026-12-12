import { useEffect, useState } from 'react';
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

export function Face({ id, alt = '', className }) {
  const [url, setUrl] = useState(() => (hasFace(id) ? faceUrl(id) : null));
  useEffect(() => {
    if (url) return;
    const job = () => setUrl(faceUrl(id));
    queue.push(job);
    if (!busy) { busy = true; setTimeout(paintNext, 0); }
    return () => { const i = queue.indexOf(job); if (i >= 0) queue.splice(i, 1); };
  }, [id]);
  return <img className={className} src={url ?? undefined} alt={alt} />;
}
