// The picture on the front of every card, and the 1909 original shown beside it.
import { FACE_W, FACE_H, sheet, makePiece } from './paper';
import { ART, paintSky } from './emblems';
import { summonFor } from './index';

const originals = import.meta.glob('../assets/rws/*.webp', { eager: true, query: '?url', import: 'default' });
export const originalUrl = id => originals[`../assets/rws/${String(id).padStart(2, '0')}.webp`];

export const EMBLEMS = Object.fromEntries(Object.entries(ART).map(([id, [, , draw]]) => [id, draw]));

const faces = {}, urls = {};

export function getFace(id) {
  if (faces[id]) return faces[id];
  const face = sheet(FACE_W, FACE_H), c = face.getContext('2d');
  const summon = summonFor(id);
  if (summon) summon.paintFace(c);
  else {
    const [top, bottom, draw] = ART[id];
    for (const layer of [makePiece(p => paintSky(p, top, bottom), 0), makePiece(draw, 12)])
      c.drawImage(layer, 40, 105, FACE_W, FACE_H, 0, 0, FACE_W, FACE_H);
  }
  return (faces[id] = face);
}

export const hasFace = id => !!urls[id];
export const faceUrl = id => (urls[id] ??= getFace(id).toDataURL('image/jpeg', 0.86));
