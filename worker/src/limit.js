// How many messages a visitor has left today. The only thing the server remembers.
import { LIMITS } from './config.js';

const key = (who, now) => `u:${who}:${now.toISOString().slice(0, 10)}`;

async function used(kv, who, now) {
  const n = Number.parseInt(await kv.get(key(who, now)), 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export async function left(kv, who, now = new Date()) {
  return Math.max(0, LIMITS.perDay - await used(kv, who, now));
}

export async function spend(kv, who, now = new Date()) {
  const n = await used(kv, who, now) + 1;
  await kv.put(key(who, now), String(n), { expirationTtl: 172800 });
  return Math.max(0, LIMITS.perDay - n);
}
