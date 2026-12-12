// Which card has which summon. Add a new card's summon here.
import * as emperor from './cards/emperor';
import * as tower from './cards/tower';
import * as star from './cards/star';

const BUILT = { 4: emperor, 16: tower, 17: star };
const made = {};

export const summonFor = id => (BUILT[id] ? (made[id] ??= BUILT[id].create()) : null);
