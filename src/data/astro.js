// The Golden Dawn links between the Major Arcana and astrology, which the 1909 deck was drawn with.
const LINKS = [
  ['air', 'element'], ['Mercury', 'planet'], ['the Moon', 'planet'], ['Venus', 'planet'], ['Aries', 'sign'], ['Taurus', 'sign'],
  ['Gemini', 'sign'], ['Cancer', 'sign'], ['Leo', 'sign'], ['Virgo', 'sign'], ['Jupiter', 'planet'], ['Libra', 'sign'],
  ['water', 'element'], ['Scorpio', 'sign'], ['Sagittarius', 'sign'], ['Capricorn', 'sign'], ['Mars', 'planet'], ['Aquarius', 'sign'],
  ['Pisces', 'sign'], ['the Sun', 'planet'], ['fire', 'element'], ['Saturn', 'planet'],
];
// Two to Ten of each suit share a third of a sign with a planet; the Aces and the court belong to the element itself.
const SUIT_LINKS = [
  ['fire', ['Mars', 'the Sun', 'Venus', 'Saturn', 'Jupiter', 'Mars', 'Mercury', 'the Moon', 'Saturn'], ['Aries', 'Leo', 'Sagittarius']],
  ['water', ['Venus', 'Mercury', 'the Moon', 'Mars', 'the Sun', 'Venus', 'Saturn', 'Jupiter', 'Mars'], ['Cancer', 'Scorpio', 'Pisces']],
  ['air', ['the Moon', 'Saturn', 'Jupiter', 'Venus', 'Mercury', 'the Moon', 'Jupiter', 'Mars', 'the Sun'], ['Libra', 'Aquarius', 'Gemini']],
  ['earth', ['Jupiter', 'Mars', 'the Sun', 'Mercury', 'the Moon', 'Saturn', 'the Sun', 'Venus', 'Mercury'], ['Capricorn', 'Taurus', 'Virgo']],
];
const minorSign = n => {
  const [element, planets, signs] = SUIT_LINKS[Math.floor(n / 14)], at = n % 14 - 1; // Ace is -1, Two is 0
  return planets[at] ? { name: planets[at], kind: 'decan', sign: signs[Math.floor(at / 3)] } : { name: element, kind: 'element' };
};
export const signOf = id => (LINKS[id] ? { name: LINKS[id][0], kind: LINKS[id][1] } : id >= 22 && id < 78 ? minorSign(id - 22) : null);

const WHEEL = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const DATES = ['21 Mar to 19 Apr', '20 Apr to 20 May', '21 May to 20 Jun', '21 Jun to 22 Jul', '23 Jul to 22 Aug', '23 Aug to 22 Sep',
  '23 Sep to 22 Oct', '23 Oct to 21 Nov', '22 Nov to 21 Dec', '22 Dec to 19 Jan', '20 Jan to 18 Feb', '19 Feb to 20 Mar'];
export const SIGNS = WHEEL.map((name, i) => ({ name, dates: DATES[i], card: LINKS.findIndex(l => l[0] === name), minor: [...Array(56).keys()].filter(n => minorSign(n).sign === name).map(n => n + 22) }));
