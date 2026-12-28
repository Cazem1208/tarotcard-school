import { parseRoute } from './route';

test.each([
  ['', { screen: 'home' }], ['#/library', { screen: 'library' }],
  ['#/card/16', { screen: 'card', id: 16 }], ['#/card/77', { screen: 'card', id: 77 }], ['#/card/78', { screen: 'library' }], ['#/library/cups', { screen: 'library', chapter: 'cups' }], ['#/library/x', { screen: 'library' }], ['#/lessons/swords', { screen: 'lessons', chapter: 'swords' }], ['#/journal', { screen: 'journal' }], ['#/lesson/16', { screen: 'lesson', id: 16 }],
  ['#/card/abc', { screen: 'library' }], ['#/card/', { screen: 'library' }], ['#/lesson/0', { screen: 'lesson', id: 0 }],
  ['#/lesson/6', { screen: 'lessons' }], ['#/lessons', { screen: 'lessons' }], ['#/nonsense', { screen: 'home' }],
])('%s', (hash, want) => expect(parseRoute(hash, [])).toEqual(want));
test('the reading table has its own address', () => expect(parseRoute('#/reading', [])).toEqual({ screen: 'reading' }));
