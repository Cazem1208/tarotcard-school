// The picture on the front of every card, and the 1909 original shown beside it.
import { FACE_W, FACE_H, sheet } from './paper';
import { summonFor } from './index';

// the pictures lie beside the page, so only the ones being looked at are fetched
export const originalUrl = id => `rws/${String(id).padStart(2, '0')}.webp`;

// a canvas is large, so only the last few are kept; the small pictures made from them all stay
const KEEP = 6, faces = new Map(), urls = {};

export function getFace(id) {
  if (faces.has(id)) return faces.get(id);
  const face = sheet(FACE_W, FACE_H), c = face.getContext('2d');
  summonFor(id).paintFace(c);
  faces.set(id, face);
  if (faces.size > KEEP) faces.delete(faces.keys().next().value);
  return face;
}

export const hasFace = id => !!urls[id];
export const faceUrl = id => (urls[id] ??= getFace(id).toDataURL('image/jpeg', 0.86));
