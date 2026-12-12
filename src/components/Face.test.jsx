import { vi } from 'vitest';
import { render, act } from '@testing-library/react';
import { Face } from './Face';
import { stubCanvas } from '../test/fakeCtx';

beforeAll(stubCanvas);

test('the page shows first and the picture follows', () => {
  vi.useFakeTimers();
  const { container } = render(<><Face id={7} /><Face id={9} /></>);
  const imgs = () => [...container.querySelectorAll('img')].map(i => i.getAttribute('src'));
  expect(imgs()).toEqual([null, null]);
  act(() => { vi.runAllTimers(); });
  expect(imgs().every(src => src?.startsWith('data:image'))).toBe(true);
  vi.useRealTimers();
});
