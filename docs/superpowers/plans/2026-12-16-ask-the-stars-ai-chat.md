# Ask the Stars AI Chat Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After she turns all her cards in Ask the Stars, a chat panel writes an AI interpretation of her actual spread and lets her ask follow-ups.

**Architecture:** A small Cloudflare Worker (`worker/`) holds the API keys, builds the system prompt itself from a structured reading the game sends, counts messages per visitor per day, and tries Groq models in turn, then Gemini. The game gets a thin client (`src/logic/chat.js`) and a panel (`src/components/Chat.jsx`) shown under "Your reading". With no server address configured, or when the server says busy or the limit is used, the panel steps aside and the written reading stays.

**Tech Stack:** React 19, Vite 8, Vitest 5 (jsdom for the game, `// @vitest-environment node` for the Worker), Cloudflare Workers with one KV namespace, plain `fetch`. No new npm dependencies.

**Spec:** `docs/superpowers/specs/2026-12-16-ask-the-stars-ai-chat-design.md`

## Global Constraints

- No API key in the repo, the game, or a built file. Keys live only as Worker secrets `GROQ_API_KEY` and `GEMINI_API_KEY`.
- The system prompt is built only in the Worker. The game never sends a system message and the Worker rejects any message role other than `user` or `assistant`.
- Daily limit: 15 messages per visitor per UTC day; the automatic first reading counts as one; only successful AI replies count.
- Provider order: Groq models in the order of `CHAIN` in `worker/src/config.js`, then Gemini. Any non-OK reply or network error moves to the next entry.
- Request caps: at most 8 messages kept (the last 8), each at most 600 characters; reading has at most 10 cards; reply `max_tokens` 700.
- The Worker stores nothing but the counter. Never log message text.
- Chat copy is plain sentence case, matches the game's voice, and calls a card "reversed" (not "inverted").
- Chat is hidden entirely when `VITE_CHAT_URL` is empty.
- All tests run under the existing `npm test`; the suite must stay green (currently 193/193).

## Review Focus

- Forged or oversized request (system role, 10 MB text, 40 cards, wrong types) gets 400 and never reaches a provider.
- Every Groq model and Gemini failing returns 503 `busy`; the visitor's count is not used up, and the game keeps the written reading.
- A provider failure must not cost her a message: the counter goes up only after a successful reply.
- Reversed cards reach the AI as reversed, with the reversed meaning text, never the upright one.
- Leaving to look at a card and coming back, or re-rendering, must not send a second automatic reading.
- A prompt that lets the AI promise outcomes or give money, medical or legal instructions is a defect; the prompt text is pinned by tests.
- Opening the standalone file from disk (no allowed origin) must show "chat unavailable", not an error screen.

---

### Task 1: Worker request check and prompt

**Files:**
- Create: `worker/src/validate.js`, `worker/src/prompt.js`, `worker/src/config.js`
- Test: `worker/src/validate.test.js`, `worker/src/prompt.test.js`
- Modify: `src/test/setup.js` only if it fails under node (guard its jsdom-only lines with `typeof window !== 'undefined'`)

**Interfaces:**
- Produces: `parseRequest(body: unknown) -> { ok: true, reading: Reading, messages: Msg[] } | { ok: false, error: string }`
  where `Reading = { topic: string, question: string, spread: string, cards: { position: string, name: string, reversed: boolean, keywords: string[], meaning: string }[] }` and `Msg = { role: 'user' | 'assistant', content: string }`.
- Produces: `buildSystem(reading: Reading) -> string`; `FIRST_MESSAGE: string` (the user turn the Worker uses when `messages` is empty).
- Produces: `LIMITS = { perDay: 15, keep: 8, chars: 600, cards: 10, maxTokens: 700 }` and `CHAIN: { kind: 'groq' | 'gemini', model: string }[]` in `config.js`.

- [ ] **Step 1: Write failing tests** `validate.test.js`: `accepts a normal reading with no messages`, `rejects a system role`, `rejects a message over 600 characters`, `rejects more than 10 cards`, `keeps only the last 8 messages`, `rejects when the last message is from the assistant`, `rejects wrong types without throwing`. `prompt.test.js`: `names every position, card and whether it is reversed`, `uses the reversed meaning text for a reversed card`, `tells the AI not to predict outcomes`, `tells the AI not to give money, medical or legal instructions`, `tells the AI to be gentle and point to real people if she sounds upset`, `asks for a short, warm reading when no question was typed`.
- [ ] **Step 2: Run** `npx vitest run worker/src` — Expected: FAIL (modules missing).
- [ ] **Step 3: Implement** the three modules per the Interfaces. Put `// @vitest-environment node` at the top of each test file. In `config.js` set `CHAIN` to two Groq entries (`openai/gpt-oss-120b`, `openai/gpt-oss-20b`) and one Gemini entry; before finishing this step open Groq's and Google's model pages and set exact current ids, because ids change (the 2.5 Gemini models were retired in October 2026).
- [ ] **Step 4: Run** `npx vitest run worker/src` — Expected: PASS. Then `npm test` — Expected: all green (the existing 193 plus these).
- [ ] **Step 5: Commit** `git add worker src/test && git commit -m "worker: request check and system prompt"`

### Task 2: Provider chain

**Files:**
- Create: `worker/src/providers.js`
- Test: `worker/src/providers.test.js`

**Interfaces:**
- Consumes: `CHAIN`, `LIMITS` from `config.js`.
- Produces: `askChain(system: string, messages: Msg[], env: { GROQ_API_KEY: string, GEMINI_API_KEY: string }, fetchImpl?: typeof fetch) -> Promise<{ text: string, by: string } | null>` — `null` when every entry failed. Groq: `POST https://api.groq.com/openai/v1/chat/completions`, OpenAI chat format, `Authorization: Bearer`. Gemini: the `generateContent` REST call with the key in the `x-goog-api-key` header, system text as `systemInstruction`, assistant turns mapped to role `model`.

- [ ] **Step 1: Write failing tests** with a fake `fetchImpl`: `uses the first Groq model when it answers`, `moves to the next model after a 429`, `moves to Gemini after every Groq model fails`, `maps assistant turns to the model role for Gemini`, `returns null when everything fails`, `treats a network error like a failed reply`, `sends max_tokens from LIMITS`, `never puts a key in a URL`.
- [ ] **Step 2: Run** `npx vitest run worker/src/providers.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement** `askChain`: loop `CHAIN` in order, skip an entry whose key is missing, return on the first reply with non-empty text.
- [ ] **Step 4: Run** the same command — Expected: PASS.
- [ ] **Step 5: Commit** `git add worker && git commit -m "worker: try Groq models then Gemini"`

### Task 3: Daily limit

**Files:**
- Create: `worker/src/limit.js`
- Test: `worker/src/limit.test.js`

**Interfaces:**
- Produces: `left(kv: KVLike, who: string, now?: Date) -> Promise<number>` and `spend(kv: KVLike, who: string, now?: Date) -> Promise<number>` (returns what is left after). `KVLike = { get(key): Promise<string | null>, put(key, value, opts?: { expirationTtl: number }): Promise<void> }`. Key is `u:<who>:<UTC date>`, expiring after 2 days.

- [ ] **Step 1: Write failing tests** with an in-memory fake KV: `starts at 15`, `each spend lowers it by one`, `never goes below zero`, `a new UTC day starts again at 15`, `different visitors are counted apart`, `a missing or garbled stored value counts as zero used`.
- [ ] **Step 2: Run** `npx vitest run worker/src/limit.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement** both functions (read, parse, clamp, write with `expirationTtl: 172800`).
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Commit** `git add worker && git commit -m "worker: 15 messages a day per visitor"`

### Task 4: Worker handler and setup notes

**Files:**
- Create: `worker/src/index.js`, `worker/wrangler.toml`, `docs/ai-chat-setup.md`
- Test: `worker/src/index.test.js`

**Interfaces:**
- Consumes: `parseRequest`, `buildSystem`, `FIRST_MESSAGE`, `askChain`, `left`, `spend`.
- Produces: default export `{ fetch(request, env, ctx) }`, plus named `handle(request, env, fetchImpl?) -> Promise<Response>` for tests. `env = { GROQ_API_KEY, GEMINI_API_KEY, LIMITS_KV, ALLOWED_ORIGINS }` (`ALLOWED_ORIGINS` comma-separated). Replies, all JSON with CORS headers for an allowed `Origin` only: `200 { text, left, by }`; `400 { error: 'bad' }`; `403 { error: 'origin' }`; `429 { error: 'limit', left: 0 }`; `503 { error: 'busy', left }`. `OPTIONS` answers the preflight. Visitor id is the `CF-Connecting-IP` header.

- [ ] **Step 1: Write failing tests**: `answers a good request with text and how many are left`, `uses the first-reading message when messages is empty`, `counts a message only after a successful reply`, `returns 503 busy and keeps her count when every provider fails`, `returns 429 limit at zero without calling a provider`, `rejects a bad body with 400 and no provider call`, `rejects an origin that is not allowed with 403`, `answers the preflight`, `never echoes message text into logs` (spy on `console.log`/`console.error`).
- [ ] **Step 2: Run** `npx vitest run worker/src/index.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement** `handle`; check origin first, then `parseRequest`, then `left`, then `askChain`, then `spend`. Write `wrangler.toml` (name `card-school-chat`, `main = "src/index.js"`, one KV binding `LIMITS_KV`, `ALLOWED_ORIGINS` var set to `https://cazem1208.github.io,http://localhost:5173`).
- [ ] **Step 4: Write `docs/ai-chat-setup.md`** for the author, in plain steps: create free Cloudflare, Groq and Google AI Studio accounts; create a KV namespace; make a Worker and paste `worker/src` files (or `npx wrangler deploy`); add the two secrets and the KV binding in the dashboard; copy the Worker address; build the game with `VITE_CHAT_URL=<address> npm run standalone`. Include a "check Groq's limits and model ids in the console first" line.
- [ ] **Step 5: Run** `npm test` — Expected: all green.
- [ ] **Step 6: Commit** `git add worker docs && git commit -m "worker: handler, origin check and setup notes"`

### Task 5: Game chat client

**Files:**
- Create: `src/config.js`, `src/logic/chat.js`
- Test: `src/logic/chat.test.js`

**Interfaces:**
- Produces: `CHAT_URL: string` (`import.meta.env.VITE_CHAT_URL ?? ''`).
- Produces: `readingPayload(topic: { name: string }, question: string, chosen: Spread, drawn: { id: number, reversed: boolean }[]) -> Reading` — uses `meaning()` from `reading.js`, so a reversed card carries its reversed keywords and text.
- Produces: `ask(url: string, reading: Reading, messages: Msg[], fetchImpl?: typeof fetch) -> Promise<{ text: string, left: number }>`; throws `ChatError` with `kind: 'limit' | 'busy' | 'offline'`.
- Produces: `class ChatError extends Error { kind }`.

- [ ] **Step 1: Write failing tests**: `payload lists each position with its card and reversed flag`, `a reversed card carries the reversed meaning`, `ask posts reading and messages as JSON and returns text and left`, `429 becomes a limit error`, `503 becomes a busy error`, `a network failure becomes an offline error`, `a non-JSON reply becomes a busy error`.
- [ ] **Step 2: Run** `npx vitest run src/logic/chat.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement** both modules.
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Commit** `git add src && git commit -m "game: chat client"`

### Task 6: Chat panel in the reading

**Files:**
- Create: `src/components/Chat.jsx`
- Modify: `src/screens/Reading.jsx` (render `<Chat>` inside the `done` section, after the story list and before the note), `src/App.jsx` only if `table.current` needs a `chat` slot, `src/styles.css` (panel styles in the existing book look, phone width included)
- Test: `src/components/Chat.test.jsx`, extend `src/screens/Reading.test.jsx`

**Interfaces:**
- Consumes: `ask`, `ChatError`, `readingPayload`, `CHAT_URL`.
- Produces: `<Chat reading={Reading} signature={string} store={object} url={string} fetchImpl?={fn} />`. `signature` is the drawn deck order joined as a string; `store` is a plain object that outlives the screen (pass `memory.chat ??= {}`); when `store.signature !== signature` the panel clears it and starts fresh. The panel keeps `{ signature, messages, left }` in `store`.
- Behaviour: with no `url`, renders nothing. On first show for a signature it asks once for the automatic reading and shows "Reading your cards…" meanwhile; shows the reply with a short typed reveal (skipped when `prefers-reduced-motion` is set); then a text box (max 600 chars), a Send button, three suggestion buttons built from the cards ("What does <the obstacle card> mean for me?" style, using real position and card names), and "N left today". On `limit` shows "You have used today's messages. The written reading above is still yours." with the box disabled; on `busy` or `offline` shows "The stars are quiet right now. Try again in a little while." with a Try again button that re-sends the last request.

- [ ] **Step 1: Write failing tests** (fake `fetchImpl`): `asks once for the reading when it appears`, `does not ask again when it re-renders or comes back with the same cards`, `asks again for a new reading with different cards`, `sends a follow-up with the earlier messages`, `shows how many are left`, `limit disables the box and keeps the written reading`, `busy shows try again and retrying works`, `renders nothing without a url`, `does not send an empty message`, `suggestions use real card and position names`. In `Reading.test.jsx`: `the chat appears under Your reading only after every card is turned` and `looking a card up and coming back does not send a second reading`.
- [ ] **Step 2: Run** `npx vitest run src/components/Chat.test.jsx src/screens/Reading.test.jsx` — Expected: FAIL.
- [ ] **Step 3: Implement** `Chat.jsx` and wire it into `Reading.jsx`; add styles. Keep `Chat` free of timers that outlive unmount.
- [ ] **Step 4: Run** `npm test` — Expected: all green.
- [ ] **Step 5: Look at it** with `scripts/shoot.py` or a Playwright screenshot at desktop and phone width with a fake server address; confirm the panel does not cover the book, the music hint or the Previous and Next buttons. Run `scripts/bugs.py` — Expected: "no problems found".
- [ ] **Step 6: Commit** `git add src && git commit -m "game: AI chat panel under Your reading"`

### Task 7: Build, publish and try it for real

**Files:**
- Modify: `docs/index.html` (rebuilt output), `README.md` (one line on the chat and where the setup notes are)

- [ ] **Step 1:** `npm test` — Expected: all green. `VITE_CHAT_URL= npm run standalone` — Expected: build succeeds; grep the built file for `GROQ`/`GEMINI` — Expected: no matches.
- [ ] **Step 2:** Copy `dist/card-school.html` to `docs/index.html`, commit, push to `main`. The page stays as it is today until the author deploys the Worker and rebuilds with the address.
- [ ] **Step 3 (author's turn):** follow `docs/ai-chat-setup.md`, then tell me the Worker address; rebuild with `VITE_CHAT_URL=<address>`, copy to `docs/index.html`, push.
- [ ] **Step 4:** Open the published page, do a three-card love reading with a typed question, and check: the automatic reading mentions her actual cards and positions; a reversed card is described as reversed; a follow-up works; the "left today" number drops; a prompt asking "will he leave me?" gets a reflective answer with no prediction. Report anything off.
