import { cleanup } from '@testing-library/react';
// the Worker's tests run in node, where there is no page to clean up
afterEach(() => { if (typeof window === 'undefined') return; cleanup(); localStorage.clear(); location.hash = ''; });
// jsdom has no sound; music is checked in useTrack.test.jsx
if (typeof window !== 'undefined') Object.assign(window.HTMLMediaElement.prototype, { play: () => Promise.resolve(), pause() {} });
