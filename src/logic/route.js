import { isOpen } from './lessons';

const whole = text => (/^\d+$/.test(text ?? '') ? Number(text) : NaN);

// Turns the address after # into a screen. Anything wrong lands on the nearest sensible screen.
export function parseRoute(hash, passedList) {
  const [screen, arg] = hash.replace(/^#\/?/, '').split('/');
  if (screen === 'library' || screen === 'lessons' || screen === 'reading') return { screen };
  if (screen === 'card') { const id = whole(arg); return id >= 0 && id <= 21 ? { screen: 'card', id } : { screen: 'library' }; }
  if (screen === 'lesson') { const id = whole(arg); return isOpen(id, passedList) ? { screen: 'lesson', id } : { screen: 'lessons' }; }
  return { screen: 'home' };
}
