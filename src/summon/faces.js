// The picture on the front of every card, and the 1909 original shown beside it.
import { FACE_W, FACE_H, sheet } from './paper';
import { summonFor } from './index';

const originals = import.meta.glob('../assets/rws/*.webp', { eager: true, query: '?url', import: 'default' });
export const originalUrl = id => originals[`../assets/rws/${String(id).padStart(2, '0')}.webp`];

const faces = {}, urls = {};

export function getFace(id) {
  if (faces[id]) return faces[id];
  const face = sheet(FACE_W, FACE_H), c = face.getContext('2d');
  summonFor(id).paintFace(c);
  return (faces[id] = face);
}

export const hasFace = id => !!urls[id];
export const faceUrl = id => (urls[id] ??= getFace(id).toDataURL('image/jpeg', 0.86));
