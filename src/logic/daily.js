import { CARDS } from '../data/cards';

// One card a day, by the clock on the wall. It stays the same until midnight.
export const dayOf = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
export const todays = (daily, date) => (daily?.day === dayOf(date) ? daily : null);
export const drawToday = (rng = Math.random, date = new Date()) => ({ day: dayOf(date), id: Math.floor(rng() * CARDS.length), reversed: rng() < .3 });
