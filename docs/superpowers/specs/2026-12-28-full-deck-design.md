# The full deck, and a polish of the whole game

**Asked for:** add the missing cards "with all the visual effect", then "improve and polish everything". The how is left to Claude.

## The 56 cards
- Ids 22 to 77: Wands 22-35, Cups 36-49, Swords 50-63, Pentacles 64-77. Ace to Ten, then Page, Knight, Queen, King. The first 22 ids never change, so links and saves stay valid.
- Every card gets its own scene and its own tune, grown from its 1909 picture and its meaning. Considered and dropped: one template per suit with the number changed. It is a fifth of the work, but 56 cards that look alike cannot be told apart, and telling them apart is what the game teaches.
- What scenes share is a kit of paper pieces (`src/summon/minor/kit.js`): the four suit objects, people, horses, thrones. Pieces are small and cut once, so a phone can hold them.
- Suits are felt as elements: Wands fire, Cups water, Swords wind, Pentacles earth.
- 1909 pictures: the same public-domain Holly Voley scans as the first 22. They move out of the page into `rws/` beside it, so the page itself stays light.

## Fitting 78 cards in
- Library: by suit, with search. A star sign shows its Major card and its three Minor cards.
- Lessons: the 16 old lessons keep their numbers. Each suit is a chapter of eight, open from the start.
- Readings: the full deck by default, with a choice of the 22 Major Arcana for someone still learning.

## Polish
- Card of the day on the home table; a journal of past readings with notes, kept on the device only.
- A new chat answer starts at the top of the box.
- Pictures are painted only when they are about to be seen, and few are held in memory.

## Not in this round
Reading challenge and Card battle stay "coming soon".
