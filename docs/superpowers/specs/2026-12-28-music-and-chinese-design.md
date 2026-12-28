# Recorded music and an English/Chinese switch: design

**Approved 2026-12-28** (in chat: "Go with your picks").

## Why
The generated background tunes were not liked. The game should also be readable in Chinese.

## Music
- Home plays "Frost Waltz", Ask the Stars plays "Gymnopedie No. 1", both by Kevin MacLeod (incompetech.com), CC BY 4.0. A credit is shown on the home page and in `CREDITS.md`.
- Each card's own summon music stays, because it is timed to the animation. The table's music pauses while a card is showing.
- The files sit beside the page in `music/` and load only when they are about to play, so the page opens as fast as before.
- Mute stops them. They also pause when the page is hidden.

## Language
- `EN | 中文` at the top of every page. English at first; the choice is saved with the other settings.
- Simplified Chinese. Everything she reads changes, including the names drawn on the animated cards. The printed names on the 1909 pictures stay English.
- The AI chat answers in the chosen language. Switching does not throw away a chat or spend a message; later answers use the new language.
- The Chinese text is written by Claude and should be read by a Chinese reader.

## Approaches
| Approach | Trade-off |
|---|---|
| **English text as the key, looked up in one Chinese list (chosen)** | Screens stay readable, and a missing line falls back to English |
| Named keys for every line | Every English line moves to another file, for no gain with two languages |
| A second copy of the page in Chinese | Everything has to be built and fixed twice |

Card text has the same shape in both languages: `src/data/cards.js` and `src/data/cards.zh.js`.

## Done when
Every screen reads fully in either language on a laptop and a phone, both tracks play, loop and mute, and the chat answers in Chinese.
