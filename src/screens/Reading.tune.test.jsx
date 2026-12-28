import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { Reading } from './Reading';
import { TABLE_TRACK } from '../data/tracks';
import { TOPICS, shuffle } from '../logic/reading';
import { stubCanvas } from '../test/fakeCtx';

const heard = vi.hoisted(() => []);
vi.mock('../components/useTrack', () => ({ useTrack: (...args) => { heard.push(args); return true; } }));
beforeAll(stubCanvas);

test("the table's music hushes while a card is showing, so only the card is heard", () => {
  const memory = { reading: { step: 'read', topic: TOPICS[0], question: 'q', spreadKey: 'time', reversals: true, deck: shuffle(() => .5), taken: [0, 1, 2], turned: [], looking: null } };
  render(<Reading save={{ passed: [], settings: { mute: false, lessShake: true } }} onSave={vi.fn()} memory={memory} />);
  expect(heard.at(-1)).toEqual([TABLE_TRACK, false, false]);
  fireEvent.click(screen.getByRole('button', { name: 'Turn over Past' }));
  expect(heard.at(-1)).toEqual([TABLE_TRACK, false, true]);
});
