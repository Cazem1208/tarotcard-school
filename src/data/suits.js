// The five chapters of the deck, and the short way to read a Minor card: what its suit is about, and what its number does.
export const CHAPTERS = [
  { key: 'major', name: 'Major Arcana', about: 'The big chapters of a life' },
  { key: 'wands', name: 'Wands', about: 'Fire: what drives you', gist: 'drive and action' },
  { key: 'cups', name: 'Cups', about: 'Water: what you feel', gist: 'feelings and love' },
  { key: 'swords', name: 'Swords', about: 'Air: what you think and say', gist: 'thoughts and words' },
  { key: 'pentacles', name: 'Pentacles', about: 'Earth: work, money and home', gist: 'work, money and home' },
];
export const chapterOf = card => CHAPTERS.find(c => c.key === (card.suit ?? 'major'));
export const isChapter = key => CHAPTERS.some(c => c.key === key);

// from Ace to King
export const RANK_WORDS = [
  ['Ace', 'a beginning'], ['Two', 'a choice or a meeting'], ['Three', 'first growth'], ['Four', 'a pause, something solid'], ['Five', 'trouble and change'],
  ['Six', 'help and balance'], ['Seven', 'a test'], ['Eight', 'movement and effort'], ['Nine', 'nearly there'], ['Ten', 'the end of the story'],
  ['Page', 'someone learning'], ['Knight', 'someone on the move'], ['Queen', 'someone who cares for it'], ['King', 'someone who leads with it'],
];
