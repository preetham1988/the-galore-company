import { useRef } from 'react';
import { asset } from '../content.js';
import { ease, lerp, span, useScene, window01 } from '../lib/motion.js';
import { Frames } from '../lib/Frames.jsx';
import { Sprinkles } from '../lib/Sprinkles.jsx';

const STEPS = [
  [0.0, 0.2, 'Cream.'],
  [0.2, 0.56, 'Soaked ladyfingers.'],
  [0.56, 0.8, 'More cream.'],
];

export default function Tiramisu() {
  const film = useRef(null);
  const reel = useRef(null);
  const party = useRef(null);
  const end = useRef(null);
  const words = useRef([]);
  const scene = useScene((p) => {
    film.current.seek(span(p, 0.02, 0.78));
    words.current.forEach((el, i) => {
      const [a, b] = STEPS[i];
      const v = i === 0 ? 1 - span(p, b - 0.04, b) : window01(p, a, b);
      el.style.opacity = v;
      el.style.transform = `translateY(${(p > (a + b) / 2 ? -1 : 1) * (1 - v) * 60}px)`;
    });
    // The film opens out into the finished table.
    const o = ease(span(p, 0.8, 0.95));
    party.current.style.clipPath = `circle(${lerp(0, 78, o)}% at 50% 50%)`;
    party.current.firstChild.style.transform = `scale(${lerp(1.35, 1, o)})`;
    reel.current.style.transform = `scale(${lerp(1, 1.12, o)})`;
    end.current.style.opacity = span(p, 0.9, 0.96);
  });

  return (
    <section id="tiramisu" className="scene film tiramisu" ref={scene} style={{ '--len': 5.5 }}>
      <div className="stage">
        <h2>Tiramisu</h2>
        <div className="reel" ref={reel}>
          <Frames ref={film} name="tiramisu" count={96} label="Tiramisu being layered in a glass: cream, soaked ladyfingers, then more cream" />
        </div>
        <div className="steps">
          {STEPS.map(([, , w], i) => <p key={w} ref={(el) => { words.current[i] = el; }}>{w}</p>)}
        </div>
        <div className="party" ref={party}>
          <img src={asset('img/photo-tiramisu.webp')} loading="lazy" alt="Individual tiramisu cups on a two-tier stand" />
          <Sprinkles kind="cocoa" />
          <p ref={end}>A dusting of cocoa, and one each.</p>
        </div>
      </div>
    </section>
  );
}
