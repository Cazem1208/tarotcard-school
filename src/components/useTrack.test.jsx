import { render, act, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { useTrack } from './useTrack';

const TRACK = { file: 'music/x.mp3', volume: .5 };
let allowed, play, pause;
beforeEach(() => {
  allowed = true;
  play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => (allowed ? Promise.resolve() : Promise.reject(new DOMException('no tap yet', 'NotAllowedError'))));
  pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());
function Player({ muted = false, quiet = false }) { return <p>{useTrack(TRACK, muted, quiet) ? 'on' : 'off'}</p>; }
const show = async props => { let view; await act(async () => { view = render(<Player {...props} />); }); return view; };

test('plays the file in a loop', async () => {
  const { container } = await show();
  const track = play.mock.contexts[0];
  expect(track.src).toContain('music/x.mp3');
  expect(track.loop).toBe(true);
  expect(container.textContent).toBe('on');
});
test('waits for a tap when the browser blocks it', async () => {
  allowed = false;
  const { container } = await show();
  expect(container.textContent).toBe('off');
  allowed = true;
  await act(async () => { fireEvent.pointerUp(window); });
  expect(container.textContent).toBe('on');
});
test('muted music never starts, so it is never downloaded', async () => {
  await show({ muted: true });
  await act(async () => { fireEvent.pointerUp(window); });
  expect(play).not.toHaveBeenCalled();
});
test('hushes and comes back', async () => {
  const view = await show();
  pause.mockClear(); play.mockClear();
  await act(async () => { view.rerender(<Player quiet />); });
  expect(pause).toHaveBeenCalled();
  await act(async () => { view.rerender(<Player />); });
  expect(play).toHaveBeenCalledTimes(1);
});
test('leaving the page stops it', async () => {
  const view = await show();
  pause.mockClear();
  view.unmount();
  expect(pause).toHaveBeenCalled();
});
