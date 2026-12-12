import { parseRoute } from './route';

test.each([
  ['', { screen: 'home' }], ['#/library', { screen: 'library' }],
  ['#/card/16', { screen: 'card', id: 16 }], ['#/card/99', { screen: 'library' }],
  ['#/card/abc', { screen: 'library' }], ['#/card/', { screen: 'library' }], ['#/lesson/0', { screen: 'lesson', id: 0 }],
  ['#/lesson/6', { screen: 'lessons' }], ['#/lessons', { screen: 'lessons' }], ['#/nonsense', { screen: 'home' }],
])('%s', (hash, want) => expect(parseRoute(hash, [])).toEqual(want));
test('the reading table has its own address', () => expect(parseRoute('#/reading', [])).toEqual({ screen: 'reading' }));
