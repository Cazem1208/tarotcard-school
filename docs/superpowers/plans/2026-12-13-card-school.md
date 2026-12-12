# Card School Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A tarot learning game with a library of all 22 Major Arcana, lessons with quizzes, and paper cut-out summons.

**Architecture:** A React single-page app with no server. Card text, lesson rules and saving are plain JavaScript modules with unit tests. Summons are drawn on a canvas by one shared player; each card adds a small module that says what happens at time `u`.

**Tech Stack:** JavaScript, React 19, Vite 8, Vitest 5, @testing-library/react with jsdom, Canvas 2D, Web Audio. No other runtime libraries.

**Spec:** `docs/superpowers/specs/2026-12-13-card-school-design.md`

## Global Constraints

- All 22 Major Arcana, ids 0 to 21. No Minor Arcana, accounts, sync, online play or Steam packaging.
- Works on a laptop first and fits a phone screen (test widths 1366 and 360).
- Every animation can be skipped. Settings: mute, less shaking.
- A weak phone must not lag: draw each paper piece once, then only move it.
- No picture, sound or text we have no right to use. Record the source of each in `CREDITS.md`.
- Paper cut-out style for every picture Claude makes. Figures are shown whole; a scene stays on one screen.
- The 1909 original of each card is shown beside the paper one on the card page and in a lesson's learn step, during the summon too, labelled "1909 original, by Pamela Colman Smith". Never in quiz questions. No "Rider-Waite" in the game's name.
- Lessons: 3 new cards each in order 0 to XXI (last has 1). Upright first; reversed open after all upright.
- Quiz: 5 questions, 4 to pass, unlimited retries. Uses only names, pictures, keywords and short meanings.
- A card's summon grows from its backstory and meaning together. The Emperor, The Tower and The Star are approved as they look in `reference/three-summons.html`; other cards' ideas are drafts, shown to izac before they are kept.

## Review Focus

1. Browser storage blocked or holding junk: the game still opens and plays (Task 2).
2. Leaving a card mid-summon, or tapping many times: sound stops, only one animation runs (Task 4).
3. A typed or old link to a missing card or a locked lesson: lands somewhere sensible, no blank page (Task 7).
4. Switching tab or locking the phone mid-summon: on return, no burst of stacked sounds (Task 4).
5. A short phone screen: card, name and buttons stay reachable (Task 10).

## File Structure

| Path | Holds |
|---|---|
| `src/data/cards.js` | The 22 cards' text |
| `src/logic/save.js`, `lessons.js`, `quiz.js`, `route.js` | Rules, no screen code |
| `src/summon/paper.js`, `sound.js`, `player.js` | Shared drawing, audio, timeline |
| `src/summon/cards/emperor.js`, `tower.js`, `star.js` | One file per summon |
| `src/summon/faces.js`, `index.js` | Card pictures; which card has which summon |
| `src/screens/Home.jsx`, `Library.jsx`, `CardPage.jsx`, `Lessons.jsx`, `Lesson.jsx` | One screen each |
| `src/components/SummonView.jsx` | Canvas plus its buttons |

---

### Task 1: Project and card data

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `.gitignore`, `CREDITS.md`, `src/data/cards.js`
- Test: `src/data/cards.test.js`

**Interfaces:**
- Produces: `CARDS: Card[]` ordered by id, where
  `Card = { id, numeral, name, keywords: [3], short, upright, reversed: { keywords: [3], short, text }, symbols: [{ thing, means }], love, work, money, journey }`
- Numerals: `'0'`, then `'I'` to `'XXI'`. `journey` is one line linking the card to the one before it.

- [ ] **Step 1: Set up the project**

`git init`, then work on branch `card-school`. Install `react react-dom` and, as dev, `vite @vitejs/plugin-react vitest jsdom @testing-library/react`. Scripts: `dev`, `build`, `test` (`vitest run`). In `vite.config.js` set `base: './'` and test environment `jsdom`.

- [ ] **Step 2: Write the failing test**

```js
test('22 cards, complete and distinct', () => {
  expect(CARDS.map(c => c.id)).toEqual([...Array(22).keys()]);
  expect([CARDS[0].name, CARDS[4].name, CARDS[16].name, CARDS[17].name, CARDS[21].name])
    .toEqual(['The Fool', 'The Emperor', 'The Tower', 'The Star', 'The World']);
  expect(new Set(CARDS.map(c => c.short)).size).toBe(22);
  expect(new Set(CARDS.map(c => c.reversed.short)).size).toBe(22);
  for (const c of CARDS) {
    expect(c.keywords).toHaveLength(3);
    expect(c.reversed.keywords).toHaveLength(3);
    expect(c.symbols.length).toBeGreaterThanOrEqual(3);
    for (const k of ['numeral', 'short', 'upright', 'love', 'work', 'money', 'journey']) expect(c[k]).toBeTruthy();
  }
  expect(CARDS[4].keywords).toEqual(['Authority', 'Structure', 'Stability']);
  expect(CARDS[16].keywords).toEqual(['Upheaval', 'Sudden change', 'Truth']);
  expect(CARDS[17].keywords).toEqual(['Hope', 'Healing', 'Renewal']);
});
```

- [ ] **Step 3: Run it** — `npx vitest run src/data` — Expected: FAIL, cannot resolve `./cards`

- [ ] **Step 4: Write `CARDS`**

Write the text fresh in simple English for a beginner; do not copy any book or website. `short` is one sentence of at most 12 words that does not contain the card's name.

- [ ] **Step 5: Run it** — Expected: PASS

- [ ] **Step 6: Commit** — `git commit -m "add project and card data"`

### Task 2: Saving

**Files:** Create `src/logic/save.js` — Test `src/logic/save.test.js`

**Interfaces:**
- Produces: `loadSave(storage) → Save`, `writeSave(storage, save) → boolean`, where `Save = { passed: number[], settings: { mute: boolean, lessShake: boolean } }`. Key `'tarot.v1'`.

- [ ] **Step 1: Write the failing test**

```js
const fresh = { passed: [], settings: { mute: false, lessShake: false } };
const fake = (v) => ({ getItem: () => v, setItem() {} });
const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };

test.each([null, 'not json', '5', 'null', '{"passed":"x"}'])('junk %s gives a fresh save', v => {
  expect(loadSave(fake(v))).toEqual(fresh);
});
test('blocked storage never throws', () => {
  expect(loadSave(broken)).toEqual(fresh);
  expect(writeSave(broken, fresh)).toBe(false);
});
test('round trip', () => {
  let held; const s = { getItem: () => held, setItem: (_, v) => { held = v; } };
  const save = { passed: [0, 1], settings: { mute: true, lessShake: true } };
  expect(writeSave(s, save)).toBe(true);
  expect(loadSave(s)).toEqual(save);
});
```

- [ ] **Step 2: Run it** — `npx vitest run src/logic/save` — Expected: FAIL
- [ ] **Step 3: Implement both functions.** `lessShake` defaults to true when `window.matchMedia?.('(prefers-reduced-motion: reduce)').matches`.
- [ ] **Step 4: Run it** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "add saving"`

### Task 3: Lessons and quiz rules

**Files:** Create `src/logic/lessons.js`, `src/logic/quiz.js` — Test `src/logic/lessons.test.js`, `quiz.test.js`

**Interfaces:**
- Consumes: `CARDS`
- Produces:
  - `LESSONS: { index, reversed: boolean, cardIds: number[] }[]` (0–7 upright, 8–15 reversed)
  - `isOpen(index, passed) → boolean`
  - `reviewIds(index) → number[]` (cards from earlier lessons of the same direction)
  - `buildQuiz(index, rng = Math.random) → Question[]`, `Question = { cardId, kind: 'picture'|'keywords'|'short', options: number[4] }`; the answer is `cardId`
  - `pickWrong(cardId, seenIds, rng) → number[3]`
  - `passed(correctCount) → boolean`

- [ ] **Step 1: Write the failing tests**

```js
test('lesson layout', () => {
  expect(LESSONS).toHaveLength(16);
  expect(LESSONS[0].cardIds).toEqual([0, 1, 2]);
  expect(LESSONS[7].cardIds).toEqual([21]);
  expect(LESSONS[8]).toMatchObject({ reversed: true, cardIds: [0, 1, 2] });
});
test('one lesson opens at a time', () => {
  expect(isOpen(0, [])).toBe(true);
  expect(isOpen(1, [])).toBe(false);
  expect(isOpen(8, [0, 1, 2, 3, 4, 5, 6])).toBe(false);
  expect(isOpen(8, [0, 1, 2, 3, 4, 5, 6, 7])).toBe(true);
  expect(isOpen(16, [...Array(16).keys()])).toBe(false);
});
test.each([...Array(16).keys()])('quiz %i is fair', i => {
  const q = buildQuiz(i);
  expect(q).toHaveLength(5);
  for (const id of LESSONS[i].cardIds) expect(q.some(x => x.cardId === id)).toBe(true);
  for (const x of q) {
    expect(new Set(x.options).size).toBe(4);
    expect(x.options).toContain(x.cardId);
    expect([...LESSONS[i].cardIds, ...reviewIds(i)]).toContain(x.cardId);
  }
  expect(new Set(q.map(x => x.cardId + x.kind)).size).toBe(5);
});
test('4 of 5 passes', () => { expect(passed(3)).toBe(false); expect(passed(4)).toBe(true); });
```

- [ ] **Step 2: Run them** — `npx vitest run src/logic` — Expected: FAIL for lessons and quiz
- [ ] **Step 3: Implement.** New cards are asked first, the rest come from `reviewIds`; with no review cards, repeat new cards with a different `kind`. Shuffle questions and options with `rng`.

`pickWrong` decides how tricky the quiz feels (random cards, or cards already seen so she must really tell them apart). Offer izac the chance to write this 5 to 10 line function; default: prefer `seenIds`, fill the rest from all cards.

- [ ] **Step 4: Run them** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "add lesson and quiz rules"`

### Task 4: Summon player and sound

**Files:** Create `src/summon/paper.js`, `sound.js`, `player.js` — Test `src/summon/player.test.js`

**Interfaces:**
- Produces:
  - `paper.js`: `makePiece(draw(ctx, shapes), depth) → canvas` (600×900), `shapes = { poly, disc, line }`
  - `sound.js`: `createSound() → { play(name, arg?), setMuted(bool), stop(), dispose() }`; no AudioContext is made before the first `play`
  - `Summon = { bannerAt, settleAt, events: { at, run(fx) }[], draw(g, u, fx) }`. `u` is seconds after the hold. `fx` offers `shake(amount)`, `flash(age, length)`, `particles(gravity)`, `spray(x, y, count, speed, lift, colours, size)`, `sound(name, arg)`, `footing(x, y, w, h)` (draws this card face up)
  - **Events may only play sound or spawn particles. Everything that stays visible is computed from `u`**, so Skip is just a jump in time
  - `dueEvents(events, fired: Set, u) → event[]` (due and not stale; stale = `u - at > 0.25`, marked fired but not returned)
  - `createPlayer(canvas, { card, summon, face, settings, sound, now, raf, caf }) → { play(), skip(), setSettings(s), phase(), destroy() }`; phase is `'back'|'flip'|'act'|'done'`. `summon: null` means flip, then banner 0.4 s later
  - Timing: flip 0.7 s, act starts at 2.3 s

- [ ] **Step 1: Write the failing tests**

Use a fake context (a Proxy whose every method does nothing), a hand-stepped `now`, and a fake `raf`/`caf` that records pending callbacks.

```js
test('late events are dropped, not stacked', () => {
  const ev = [{ at: 0 }, { at: 1 }, { at: 3 }], fired = new Set();
  expect(dueEvents(ev, fired, 3.1)).toEqual([ev[2]]);
  expect(dueEvents(ev, fired, 3.2)).toEqual([]);
});
test('one loop however often play is tapped', () => {
  p.play(); p.play(); p.play();
  expect(pending.size).toBe(1);
});
test('destroy stops the loop and the sound', () => {
  p.play(); p.destroy();
  expect(pending.size).toBe(0);
  expect(sound.stop).toHaveBeenCalled();
});
test('skip goes to the end without sound', () => {
  p.play(); p.skip(); step(16);
  expect(p.phase()).toBe('done');
  expect(sound.play).not.toHaveBeenCalled();
});
test('card without a summon still flips and finishes', () => {
  p = make({ summon: null }); p.play(); step(1500);
  expect(p.phase()).toBe('done');
});
```

- [ ] **Step 2: Run them** — `npx vitest run src/summon` — Expected: FAIL
- [ ] **Step 3: Implement,** moving the code from `reference/three-summons.html` (sections "paper pieces", "sound", "shared start and end", "extra sounds", "the show"). Replace globals with the arguments above. Clamp the particle time step to 0.05 s.
- [ ] **Step 4: Run them** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "add summon player and sound"`

### Task 5: The three summons

**Files:** Create `src/summon/cards/emperor.js`, `tower.js`, `star.js`, `scripts/shoot.py` — Test `src/summon/cards/cards.test.js`

**Interfaces:**
- Consumes: `makePiece`, `Summon`
- Produces: each file exports `create() → Summon & { paintFace(ctx) }` (face is 520×780). Art is built inside `create`, not on import.

- [ ] **Step 1: Write the failing test** — with `HTMLCanvasElement.prototype.getContext` stubbed to the fake context:

```js
test.each([emperor, tower, star])('summon runs start to finish', m => {
  const s = m.create(), fx = fakeFx();
  expect(s.settleAt).toBeGreaterThan(s.bannerAt);
  expect(s.events.every(e => e.at >= 0 && e.at <= s.settleAt)).toBe(true);
  for (let u = 0; u <= s.settleAt; u += 0.05) s.draw(fakeCtx(), u, fx);
  s.events.forEach(e => e.run(fx));
});
```

- [ ] **Step 2: Run it** — Expected: FAIL
- [ ] **Step 3: Move each summon** from its section of the reference file into its module, keeping every number and colour. `once(...)` calls become `events`. `settleAt` is `bannerAt + 1.5`.
- [ ] **Step 4: Run it** — Expected: PASS
- [ ] **Step 5: Compare by eye.** `scripts/shoot.py` (Playwright, clock paused) saves frames of each summon at `u` = 0.5, 2.0, the lightning (Tower), and `settleAt`, for both the app and the reference. Expected: they match.
- [ ] **Step 6: Commit** — `git commit -m "add Emperor, Tower and Star summons"`

### Task 6: A paper picture for every card

**Files:** Create `src/summon/faces.js`, `src/summon/index.js` — Test `src/summon/faces.test.js`

**Interfaces:**
- Produces: `originalUrl(cardId) → string` (the 1909 scan in `src/assets/rws/NN.webp`); `summonFor(cardId) → Summon | null` (4, 16, 17 only, created once and cached); `getFace(cardId) → canvas 520×780` (cached); `faceUrl(cardId) → string`; `EMBLEMS: Record<number, draw(ctx, shapes)>` for the other 19

- [ ] **Step 1: Write the failing test**

```js
test('every card has a picture', () => {
  expect(new Set(CARDS.map(c => originalUrl(c.id))).size).toBe(22);
  for (const c of CARDS) expect(getFace(c.id)).toMatchObject({ width: 520, height: 780 });
  expect(Object.keys(EMBLEMS)).toHaveLength(19);
  expect(getFace(3)).toBe(getFace(3));
  expect(summonFor(4)).toBeTruthy();
  expect(summonFor(0)).toBeNull();
});
```

- [ ] **Step 2: Run it** — Expected: FAIL
- [ ] **Step 3a: Get the 22 originals** (ask izac first): `images/00-TheFool.webp` to `21-TheWorld.webp` from `github.com/TaroSchenker/tarot-card-data` (300×527, about 965 KB in all), saved as `src/assets/rws/00.webp` to `21.webp`. Look at all 22 and check each matches its card. Record in `CREDITS.md`: public-domain 1909 art, scans by Holly Voley via Wikimedia Commons, black frame and files via Taro's Tarot.
- [ ] **Step 3: Draw 19 paper emblems:** one clear object from each card's row in the spec (bundle, four tools, two pillars and moon, wheat, keys, and so on) on its own background colour. These stand in until that card gets its summon.
- [ ] **Step 4: Run it** — Expected: PASS
- [ ] **Step 5: Screenshot all 22 faces in one sheet and show izac.**
- [ ] **Step 6: Commit** — `git commit -m "add card pictures"`

### Task 7: App shell, Home and Library

**Files:** Create `src/logic/route.js`, `src/App.jsx`, `src/screens/Home.jsx`, `Library.jsx`, `src/styles.css` — Test `src/logic/route.test.js`, `src/App.test.jsx`

**Interfaces:**
- Produces: `parseRoute(hash, passed) → { screen: 'home'|'library'|'card'|'lessons'|'lesson', id? }`; `App` holds the `Save` and passes it down, with `onSave(next)`

- [ ] **Step 1: Write the failing tests**

```js
test.each([
  ['', { screen: 'home' }], ['#/library', { screen: 'library' }],
  ['#/card/16', { screen: 'card', id: 16 }], ['#/card/99', { screen: 'library' }],
  ['#/card/abc', { screen: 'library' }], ['#/lesson/0', { screen: 'lesson', id: 0 }],
  ['#/lesson/6', { screen: 'lessons' }], ['#/nonsense', { screen: 'home' }],
])('%s', (hash, want) => expect(parseRoute(hash, [])).toEqual(want));

test('library shows all 22', () => {
  location.hash = '#/library';
  render(<App />);
  expect(screen.getAllByRole('link', { name: /^(0|[IVX]+) / })).toHaveLength(22);
});
```

- [ ] **Step 2: Run them** — Expected: FAIL
- [ ] **Step 3: Implement.** Hash links, so the phone's back button works and it can be hosted anywhere. Home has Card School (Library, Lessons) and two "coming soon" entries. Before styling, use the frontend-design skill; keep the paper cut-out look.
- [ ] **Step 4: Run them** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "add home and library"`

### Task 8: Card page

**Files:** Create `src/components/SummonView.jsx`, `src/screens/CardPage.jsx` — Test `src/screens/CardPage.test.jsx`

**Interfaces:**
- Consumes: `createPlayer`, `summonFor`, `getFace`, `createSound`, `Save.settings`
- Produces: `<SummonView card settings onSettings />` with buttons "Play", "Skip", "Less shaking", "Mute"; `<Original cardId />` in `src/components/Original.jsx` (picture and label; tap to open large, tap again to close)

- [ ] **Step 1: Write the failing test**

```js
test('upright shows first, the rest opens on tap', () => {
  render(<CardPage id={16} save={fresh} onSave={onSave} />);
  expect(screen.getByRole('heading', { name: /The Tower/ })).toBeTruthy();
  expect(screen.getByText(CARDS[16].upright)).toBeTruthy();
  for (const t of ['Reversed', 'Symbols', 'Love', 'Work', 'Money'])
    expect(screen.getByText(t).closest('details').open).toBe(false);
});
test('the 1909 original is beside the card', () => {
  render(<CardPage id={16} save={fresh} onSave={onSave} />);
  expect(screen.getByRole('img', { name: '1909 original of The Tower' }).getAttribute('src')).toBe(originalUrl(16));
});
test('mute is saved', () => {
  render(<CardPage id={16} save={fresh} onSave={onSave} />);
  fireEvent.click(screen.getByRole('button', { name: 'Mute' }));
  expect(onSave).toHaveBeenCalledWith({ passed: [], settings: { mute: true, lessShake: false } });
});
```

- [ ] **Step 2: Run it** — Expected: FAIL
- [ ] **Step 3: Implement.** `SummonView` destroys its player on unmount and when `card` changes. `Original` sits to the right of the canvas; under 700 px wide it is a thumbnail next to the buttons. Previous and next card links at the bottom.
- [ ] **Step 4: Run it** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "add card page"`

### Task 9: Lessons and quiz screens

**Files:** Create `src/screens/Lessons.jsx`, `Lesson.jsx` — Test `src/screens/Lesson.test.jsx`

**Interfaces:**
- Consumes: `LESSONS`, `isOpen`, `buildQuiz`, `passed`, `faceUrl`, `CARDS`, `Save`
- Produces: `<Lesson id save onSave rng />`: learn the new cards, "Start quiz", 5 questions, result

- [ ] **Step 1: Write the failing tests** — `answer(n)` clicks through 5 questions getting `n` right, reading each answer from `data-card-id` on the question.

```js
test('4 right saves the lesson', () => { start(0); answer(4); expect(onSave).toHaveBeenCalledWith({ ...fresh, passed: [0] }); });
test('3 right does not, and offers a retry', () => {
  start(0); answer(3);
  expect(onSave).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
});
test('passing twice keeps one entry', () => { start(0, { ...fresh, passed: [0] }); answer(5); expect(onSave).not.toHaveBeenCalled(); });
```

- [ ] **Step 2: Run them** — Expected: FAIL
- [ ] **Step 3: Implement.** Learn step shows picture, `Original` beside it, name, keywords, short meaning and the `journey` line. A wrong answer shows the right one before moving on. Locked lessons show as locked in the list. A picture question must not print the name anywhere, including its `alt` text.
- [ ] **Step 4: Run them** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "add lessons and quiz"`

### Task 10: Phone fit, speed and credits

**Files:** Modify `src/styles.css`, `CREDITS.md`, `scripts/shoot.py`

- [ ] **Step 1: Check layout** at 1366×768, 360×780 and 360×640. Expected: no sideways scroll; on a card page the whole canvas, its four buttons and the 1909 original (or its thumbnail) are visible without scrolling; on Lesson, a question and four answers fit.
- [ ] **Step 2: Check speed:** Chromium with 4× CPU slowdown, average frame time during each summon under 33 ms, and each card page ready within 2 s. Report the numbers.
- [ ] **Step 3: Write `CREDITS.md`:** every picture, sound and text, noting Claude made them (Steam needs this declared).
- [ ] **Step 4: Run** `npm test && npm run build` — Expected: all pass, build succeeds
- [ ] **Step 5: Commit** — `git commit -m "fit phone and add credits"`

### Task 11: Put it online (needs izac)

**Files:** Create `.github/workflows/pages.yml`

- [ ] **Step 1: Ask izac** to create an empty GitHub repo and give access. A GitHub Pages site can be opened by anyone with the link. Push only after a yes.
- [ ] **Step 2: Add the workflow** (test, build, deploy `dist` to Pages), push, and check the live link loads a card page.
- [ ] **Step 3: izac tries it** on the laptop and her phone: sound, smoothness, one full lesson. The sounds have never been heard by Claude.
