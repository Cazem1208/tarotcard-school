// The small sign of each chapter: a star for the Major Arcana, and the four suits.
const SHAPES = {
  major: <path d="M20 3l4.4 12.2L37 20l-12.6 4.8L20 37l-4.4-12.2L3 20l12.6-4.8z" />,
  wands: <><path d="M12 36L26 8l4 2-14 28z" /><path d="M27 9c-2-5 1-7 5-7 1 5-1 7-5 7zM22 18c-5-1-7-4-6-8 5 0 7 3 6 8zM21 24c4-3 8-2 9 1-3 3-6 3-9-1z" /></>,
  cups: <path d="M8 5h24c0 11-3 17-10 19v7l7 3v3H11v-3l7-3v-7C11 22 8 16 8 5z" />,
  swords: <path d="M20 2l3.4 5v17H31v4h-8.5v6.6a3.2 3.2 0 1 1-5 0V28H9v-4h7.6V7z" />,
  pentacles: <path fillRule="evenodd" d="M20 2a18 18 0 1 0 0 36 18 18 0 0 0 0-36zm0 5l3.4 9.2 9.8.4-7.7 6.1 2.6 9.5L20 26.7l-8.1 5.5 2.6-9.5-7.7-6.1 9.8-.4z" />,
};
export const Emblem = ({ of }) => <svg className={`emblem ${of}`} viewBox="0 0 40 40" aria-hidden="true" fill="currentColor">{SHAPES[of]}</svg>;
