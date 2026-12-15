# Tarot game: Card School design (stage 1)

## Why
A game for my girlfriend, who is starting to learn tarot: learning the cards should feel fun and look impressive. It may later become a Steam game.

## The whole game
1. **Card School** (this design): card library and lesson path
2. **Reading challenge** (later)
3. **Card battle** (later)

Each later stage gets its own design.

## Goals
- A beginner can look up any card and learn it through short lessons and quizzes
- Opening a card feels special: flip, hold, summon with sound
- Works on a laptop first, and fits a phone screen

## Not included
Accounts, syncing between devices, online play, the 56 Minor Arcana, Steam packaging.

## Must not happen
- Animations that cannot be skipped
- Lag on a weak phone
- Art or sound we have no right to use

## Approaches considered
| Approach | Trade-off |
|---|---|
| Plain HTML and JavaScript | Nothing to set up, gets tangled as screens grow |
| **React with Vite (chosen)** | Some setup and learning, stays organised, can be packaged for desktop later |
| Godot | Strong game tools, new engine and language, heavier on the web |

## Screens
- **Home:** Card School, plus "coming soon" for the two games
- **Library:** all 22 Major Arcana, always open
- **Card page:** picture and name, upright keywords and meaning first. Tap to open: reversed, symbols, love, work, money
- **Lessons:** a path of lessons, locked until the one before is passed
- **Quiz:** 5 questions, 4 right to pass, unlimited retries

## Lessons
- 3 new cards each, in order 0 to XXI (the last lesson has 1)
- Upright lessons first. Reversed lessons open after all upright ones
- Quiz questions use names, pictures, keywords and short meanings only
- Wrong answer choices come from other cards; earlier cards reappear for review

## Summon
- Paper cut-out style for every card (her pick after comparing many styles)
- Every card has its own summon that acts out its meaning, so the animation helps her remember it
- Shared start and end: flip, hold 1.5 to 2 seconds, then the card's own act, then the name banner with three keywords
- Can be skipped. Settings: mute, less shaking. Any figure is shown whole, and the scene stays on one screen
- Built first: The Emperor, The Tower, The Star. Other cards show a simple flip until theirs exists
- Claude's call, open to change: the woman on The Star wears a simple robe (the traditional card shows her nude)
- The story of the order (often called the Fool's Journey) links cards, for example The Star as calm after The Tower. Lessons can tell it one line at a time

**Approved 2026-12-13:** the Emperor, Tower and Star summons.

**Rule for every other card:** its summon grows from the card itself, its backstory and its meaning together. The other rows below are first ideas; each new summon is shown to me before it is kept.

| Card | Meaning | Its summon |
|---|---|---|
| 0 The Fool | New beginnings, a leap of faith | He strolls to the edge of the card, steps off, and floats instead of falling |
| I The Magician | Skill, willpower | Cup, wand, sword and coin fly to his table one by one, then he raises his wand |
| II The High Priestess | Intuition, hidden knowledge | A veil between two pillars slowly parts as a moon rises |
| III The Empress | Abundance, nurturing | Wheat and flowers grow out of the card until she sits among them |
| IV The Emperor | Authority, structure | Throne and ruler shoot up, sceptre slams (built) |
| V The Hierophant | Tradition, teaching | Temple pillars rise, a bell rings, two keys cross |
| VI The Lovers | Love, choice | Two halves of the card drift together under an angel's light |
| VII The Chariot | Drive, victory | It races out of the distance straight at you, raising dust |
| VIII Strength | Gentle courage | A lion roars and shakes the screen, then calms under her hand |
| IX The Hermit | Solitude, inner search | Everything goes dark, one lantern lights and slowly reveals him |
| X Wheel of Fortune | Cycles, change | The card spins like a wheel and clicks to a stop |
| XI Justice | Fairness, truth | Scales swing and settle level, then a sword stands upright |
| XII The Hanged Man | Pause, a new view | The whole screen turns upside down around him while he stays calm |
| XIII Death | Endings, transformation | Old leaves crumble away and a white flower opens at sunrise |
| XIV Temperance | Balance, patience | Water pours between two cups and its colours blend into her |
| XV The Devil | Attachment, temptation | Chains pull tight around the card, then turn out to be loose |
| XVI The Tower | Sudden upheaval | Built brick by brick, crowned, then struck by lightning (built) |
| XVII The Star | Hope, healing | Stars light one by one over a pool as she pours water (built) |
| XVIII The Moon | Illusion, fear | Monster shadows in fog turn out to be a dog, a wolf and a crayfish |
| XIX The Sun | Joy, success | Sunrise, sunflowers turn, a child rides out |
| XX Judgement | Awakening, a calling | A trumpet blast, beams of light, figures rise |
| XXI The World | Completion | A wreath closes into a circle while the other 21 cards orbit once |

## Traditional card beside ours
- Every card shows its 1909 Rider-Waite-Smith original beside the paper version, as a reference so she is not confused by a real deck
- It stays visible while the summon plays, on the card page and when learning a card in a lesson
- Label: "1909 original, by Pamela Colman Smith". The game is not named after the deck ("Rider-Waite" is a trademark)
- Never shown in quiz questions, because the card's name is printed on it
- Claude's call, open to change: on a phone it is a small picture that opens large on tap
- Use the original 1909 scans only, not later recolourings. Some cards show nude figures

## Content
- Card text lives in one data file, separate from the screens
- Claude drafts the meanings; we check them against what she is learning from
- Record where each picture, sound and text came from. Claude-made art and text must be declared on Steam

## Saving
Lesson progress and settings are saved in the browser.

## Left to the builder
Colours and fonts, file layout, animation library (canvas or PixiJS).

## Done when
She can open any of the 22 cards, finish the lessons, and watch The Emperor, The Tower and The Star summon, on the laptop and on her phone.

## Changes asked for after the first build (2026-12-13)

- All 22 cards have their own story summon.
- A summon keeps moving until the viewer pauses it; it can be replayed.
- The card page is original (smaller), our card, description. Choosing one expands it smoothly.
- Sound and story, second round (2026-12-13): the Emperor is a full story scene like the other cards; every card has its own music and story sounds (`src/summon/audio/scores.js`) and extra story effects (`src/summon/effects.js`). All sound is made in code; there are no sound files.

## Change: night-sky redesign and "Ask the Stars"

Asked for by the player: the night-sky look (mock C) as the theme, the table home page and book-style descriptions (mock B), the pinned 1909 original (mock A), and a new section for doing readings the way people do with real cards.

- Theme: night sky, moon, paper mountains; Marcellus and Karla, with Alegreya and Grenze Gotisch inside the book.
- Home: fan of cards over an astrology wheel; deck, spread and book open the library, Ask the Stars and lessons.
- Card page: book description with the card's star sign, planet or element; the Fool to World road below.
- Ask the Stars: topic, question, spread (one, past/present/future, situation/obstacle/advice, you/them/between, yes or no, Celtic Cross), shuffle, cut in three, draw, turn over, summary. 22 Major Arcana only. Reversed cards optional.

## Change: summon inside the reading

A turned card summons on the reading page itself, using the card page (1909 original, summon with its controls and sound, full meaning), with what it says for the chosen topic on top. "Turn all the cards" goes left to right and waits for each summon to finish; only one card is ever playing. The drawn cards sit in a rail beside it. The table's music hushes while a card is showing.

## Change: a livelier home page

Candles replaced by hanging paper star lanterns. A music-box tune plays on the home page (after the first tap, as browsers require) with a mute button. Each thing you pick up has its own sound: deck (library), shuffle (Ask the Stars), page (lessons), flip (a fan card), and a soft brush on hover. Gold dust follows the pointer and bursts on a tap; fan cards lean toward the pointer; the deck spreads and the book glows on hover. Reduced motion turns the movement off.

## Change: playtest notes

Previous and Next stay pinned to the foot of the book. The 1909 original is always shown upright; a reversed card is marked "reversed" under its position and in the book. The summon starts 1.2 seconds after the tap (was 2.3).

## Changes after the bug sweep

- No card picture is ever shown upside down, on the table or in lessons. A reversed card carries a "reversed" label and keeps its reversed meaning.
- "Turn all the cards" always starts from the first card again, even if it is already showing.
- The description book is placed by its real height, so it never runs past the screen.
- Hovering lifts a card's picture, not the area under the pointer, so it cannot flicker.
- `python3 scripts/bugs.py` (with the dev server running) checks the problems that unit tests cannot see.

## Summon snap

After the flip (0.7s) the card trembles faintly, growing for 0.8s, then snaps at 1.5s: a hard jolt, a quick pop, a flash, a ring of light and paper scraps. No extra sound. "Less shaking" removes the shake, pop, flash and scraps. Tuning constants are at the top of `src/summon/player.js` (`ACT`, `TREMBLE`, `SNAP`).
