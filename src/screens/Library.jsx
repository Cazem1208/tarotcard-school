import { CARDS } from '../data/cards';
import { faceUrl } from '../summon/faces';

export function Library() {
  return (
    <main className="library">
      <h1>Card library</h1>
      <ul>
        {CARDS.map(c => (
          <li key={c.id}>
            <a href={`#/card/${c.id}`}>
              <img src={faceUrl(c.id)} alt="" />
              <span>{`${c.numeral} ${c.name}`}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
