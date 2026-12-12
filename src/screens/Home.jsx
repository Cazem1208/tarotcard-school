import { Face } from '../components/Face';

export function Home() {
  return (
    <main className="home">
      <div className="fan" aria-hidden="true">
        {[4, 17, 16].map(id => <Face key={id} id={id} />)}
      </div>
      <h1>Card School</h1>
      <p>Learn the 22 Major Arcana, one story at a time.</p>
      <div className="doors">
        <a className="door" href="#/lessons"><strong>Lessons</strong><span>Three cards at a time, then a short quiz</span></a>
        <a className="door" href="#/library"><strong>Card library</strong><span>Open any card and watch it come alive</span></a>
        <div className="door soon"><strong>Reading challenge</strong><span>Coming soon</span></div>
        <div className="door soon"><strong>Card battle</strong><span>Coming soon</span></div>
      </div>
    </main>
  );
}
