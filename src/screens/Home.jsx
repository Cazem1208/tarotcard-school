import { Face } from '../components/Face';
import { Back } from '../components/Back';
import { Wheel } from '../components/Wheel';
import { CARDS } from '../data/cards';

const FAN = [0, 8, 4, 17, 13, 18, 19];
const Candle = ({ side }) => <div className={`candle ${side}`} aria-hidden="true"><i /><b /></div>;

export function Home() {
  return (
    <main className="home">
      <Candle side="left" /><Candle side="right" />
      <header>
        <h1>Card School</h1>
        <p>The Fool sets out to meet every card. Pull up a chair and walk the road with him.</p>
      </header>
      <div className="table">
        <Wheel />
        <ul className="fan">
          {FAN.map((id, i) => (
            <li key={id} style={{ '--k': i - 3 }}>
              <a href={`#/card/${id}`} aria-label={`See ${CARDS[id].name}`}><Face id={id} /></a>
            </li>
          ))}
        </ul>
      </div>
      <nav className="things">
        <a className="thing" href="#/library">
          <span className="deck" aria-hidden="true"><Back /><Back /><Back /></span>
          <strong>Card library</strong><span>Open any card and watch it come alive</span>
        </a>
        <a className="thing stars" href="#/reading">
          <span className="spread" aria-hidden="true"><Back /><Back /><Back /></span>
          <strong>Ask the Stars</strong><span>Shuffle, cut and draw your own reading</span>
        </a>
        <a className="thing" href="#/lessons">
          <span className="tome" aria-hidden="true"><em>Book of<br />lessons</em></span>
          <strong>Lessons</strong><span>Three cards at a time, then a short quiz</span>
        </a>
      </nav>
      <ul className="later"><li>Reading challenge: coming soon</li><li>Card battle: coming soon</li></ul>
    </main>
  );
}
