# Ask the Stars AI chat — design

## Intent and the why
The written card meanings are short, so a beginner may not fully understand what her cards say about her topic. A chat panel lets her ask for a fuller explanation and interpretation of the cards she actually drew, and ask follow-ups. Main user: the author's girlfriend, who is learning the cards. Later, possibly the public.

## Goals
- On the Ask the Stars result screen, a chat panel under the cards. On open, the AI automatically writes a reading of the whole spread for her topic and question (streamed), then she can ask follow-ups. Three suggested follow-up questions are shown.
- The AI is given the real reading: topic, her question, spread, each position, card, reversed or not, and the game's own meaning text for that card.
- Free to run. A small server (Cloudflare Worker, free plan) holds the keys.
- If the AI is unavailable or her daily limit is used, the existing written reading stays and the chat says to try again later. The game never breaks.

## Non-goals (this slice)
- Chat in the card library and lessons: same panel reused afterwards, separate slice.
- Accounts, saved chat history, payments, a public launch.

## Anti-goals
- Never predicts a definite outcome (e.g. a relationship ending), never gives money, medical or legal instructions. Reflective tone. If she sounds distressed, gentle, and points to real people.
- No API key ever in the game or the repo.
- No personal details sent: only the cards, topic and question text she types.

## Approaches considered
1. Small free server holding the keys (chosen). Keys hidden, daily limit enforceable, providers swappable.
2. She pastes her own API key. Rejected: wrong for a beginner and a gift.
3. In-browser model. Rejected: too heavy for her phone, weak answers.

## Decisions
- Provider order (my call): Groq first, Gemini second, written reading last. Reason: Groq's terms say it does not train on API data and by default does not retain inference data (it may keep inputs and outputs up to 30 days for troubleshooting or abuse); Gemini's free tier uses data to improve Google products, so it only sees a message when Groq is exhausted.
- Groq's free tier is shrinking: one source reports a drop to 100 requests per model per day on 2026-12-14, shared by everyone; Llama 3.1 8B is no longer free. So the server tries several Groq models in turn (kept as a list in config, not in code) before Gemini. Re-check the limits in the Groq console before launch.
- Per-visitor limit (my call): 15 messages a day, counted by the server per visitor address; the automatic first reading counts as one. Shown as "N left today".
- The server stores only that counter. It does not keep what she writes.

## Left to the builder
Worker code and tests, prompt wording, streaming format, the panel's look inside the existing night-sky book style. The author signs up for Cloudflare, Groq and Gemini and adds two keys in the dashboards.
