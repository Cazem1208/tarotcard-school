// Which card has which summon. Add a new card's summon here.
import * as fool from './cards/fool';
import * as magician from './cards/magician';
import * as priestess from './cards/priestess';
import * as empress from './cards/empress';
import * as hierophant from './cards/hierophant';
import * as lovers from './cards/lovers';
import * as chariot from './cards/chariot';
import * as strength from './cards/strength';
import * as hermit from './cards/hermit';
import * as wheel from './cards/wheel';
import * as justice from './cards/justice';
import * as hanged from './cards/hanged';
import * as death from './cards/death';
import * as temperance from './cards/temperance';
import * as devil from './cards/devil';
import * as moon from './cards/moon';
import * as sun from './cards/sun';
import * as judgement from './cards/judgement';
import * as world from './cards/world';
import * as emperor from './cards/emperor';
import * as tower from './cards/tower';
import * as star from './cards/star';
import { MINOR } from './minor';
import { EFFECTS } from './effects';
import { SCORES } from './audio/scores';
import { smooth } from './paper';

const BUILT = { 0: fool, 1: magician, 2: priestess, 3: empress, 5: hierophant, 6: lovers, 7: chariot, 8: strength, 9: hermit, 10: wheel, 11: justice, 12: hanged, 13: death, 14: temperance, 15: devil, 4: emperor, 16: tower, 17: star, 18: moon, 19: sun, 20: judgement, 21: world };
MINOR.forEach((create, i) => { BUILT[22 + i] = { create }; });
// Each summon holds several full-size pictures, so only the last few stay in memory.
const KEEP = 3, made = new Map();

// the card's own show, with its story effects painted over it
function build(id) {
  const summon = BUILT[id].create(), extra = EFFECTS[id];
  if (!extra) return summon; // the Minor Arcana carry their effects in their own scenes
  return {
    ...summon,
    draw(g, u, fx) {
      summon.draw(g, u, fx);
      g.save(); g.globalAlpha = smooth(u / .7);
      // everywhere but the name plate, which stays clear
      g.beginPath(); g.rect(-40, -40, 680, 980); g.rect(165, 834, 270, 56); g.clip('evenodd');
      extra(g, u, SCORES[id]); g.restore();
    },
  };
}

export function summonFor(id) {
  if (!BUILT[id]) return null;
  const summon = made.get(id) ?? build(id);
  made.delete(id); made.set(id, summon);
  if (made.size > KEEP) made.delete(made.keys().next().value);
  return summon;
}
