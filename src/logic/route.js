import { isOpen } from './lessons';
import { isChapter } from '../data/suits';
import { CARDS } from '../data/cards';

const whole = text => (/^\d+$/.test(text ?? '') ? Number(text) : NaN);

// Turns the address after # into a screen. Anything wrong lands on the nearest sensible screen.
export function parseRoute(hash, passedList) {
  const [screen, arg] = hash.replace(/^#\/?/, '').split('/');
  if (screen === 'library' || screen === 'lessons') return isChapter(arg) ? { screen, chapter: arg } : { screen };
  if (screen === 'reading' || screen === 'journal') return { screen };
  if (screen === 'card') { const id = whole(arg); return CARDS[id] ? { screen: 'card', id } : { screen: 'library' }; }
  if (screen === 'lesson') { const id = whole(arg); return isOpen(id, passedList) ? { screen: 'lesson', id } : { screen: 'lessons' }; }
  return { screen: 'home' };
}
