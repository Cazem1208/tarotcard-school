import { dayOf, todays, drawToday } from './daily';
import { addEntry, setNote, removeEntry } from './journal';

test('the card of the day stays until midnight', () => {
  const morning = new Date(2026, 11, 28, 7), night = new Date(2026, 11, 28, 23, 59), next = new Date(2026, 11, 29, 0, 1);
  const daily = drawToday(() => .999, morning);
  expect(daily).toEqual({ day: dayOf(morning), id: 77, reversed: false });
  expect(todays(daily, night)).toBe(daily);
  expect(todays(daily, next)).toBeNull();
  expect(todays(null)).toBeNull();
});
test('the journal keeps the newest first, holds notes and lets go', () => {
  let j = addEntry(undefined, { at: 1, cards: [] }); j = addEntry(j, { at: 2, cards: [] });
  expect(j.map(e => e.at)).toEqual([2, 1]);
  expect(setNote(j, 1, 'yes').map(e => e.note)).toEqual(['', 'yes']);
  expect(removeEntry(j, 2).map(e => e.at)).toEqual([1]);
  for (let i = 3; i < 200; i++) j = addEntry(j, { at: i, cards: [] });
  expect(j).toHaveLength(100);
});
