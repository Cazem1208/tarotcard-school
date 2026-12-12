import { CARDS } from '../data/cards';
import { Face } from '../components/Face';

export function Library() {
  return (
    <main className="library">
      <h1>Card library</h1>
      <ul>
        {CARDS.map(c => (
          <li key={c.id}>
            <a href={`#/card/${c.id}`}>
              <Face id={c.id} />
              <span>{`${c.numeral} ${c.name}`}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
