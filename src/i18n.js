// The game speaks English or Chinese. The English line itself is the key, so a screen still reads as plain text.
import { createContext, useContext } from 'react';
import { CARDS } from './data/cards';
import { CARDS_ZH } from './data/cards.zh';
import { WORDS_ZH } from './data/words.zh';

const fill = (line, values) => line.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
// `t` leaves anything it does not know as it is, so a question she typed herself passes through untouched
const voice = (lang, words, cards, comma) => ({
  lang, cards,
  t: (line, values) => { const said = Object.hasOwn(words, line) ? words[line] : line; return values ? fill(said, values) : said; },
  list: items => items.join(comma),
});

export const VOICES = { en: voice('en', {}, CARDS, ', '), zh: voice('zh', WORDS_ZH, CARDS_ZH, '、') };
export const LangContext = createContext(VOICES.en);
export const useLang = () => useContext(LangContext);
