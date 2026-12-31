import { useRef } from 'react';
import { ease, lerp, span, useScene, window01 } from '../lib/motion.js';
import { Frames } from '../lib/Frames.jsx';

const LINES = [
  ['First, the crumb coat.', 'A thin layer that seals the sponge.'],
  ['Then the colour.', 'Piped on in rings, from the board up.'],
  ['One turn at a time.', 'A turntable, a piping bag and a steady hand.'],
];

export default function Icing() {
  const film = useRef(null);
  const frame = useRef(null);
  const lines = useRef([]);
  const scene = useScene((p) => {
    film.current.seek(span(p, 0.08, 0.95));
    const o = ease(span(p, 0, 0.12));
    frame.current.style.clipPath = `inset(${lerp(24, 0, o)}% ${lerp(16, 0, o)}% round ${lerp(260, 32, o)}px)`;
    lines.current.forEach((el, i) => {
      const a = i / 3;
      const v = i === 2 ? span(p, a, a + 0.05) : i === 0 ? 1 - span(p, 0.29, 0.33) : window01(p, a, a + 1 / 3, 0.05);
      el.style.opacity = v;
      el.style.transform = `translateY(${(1 - v) * (p > a + 0.16 ? -24 : 24)}px)`;
    });
  });

  return (
    <section id="cakes" className="scene film icing" ref={scene} style={{ '--len': 4 }}>
      <div className="stage">
        <h2>Celebration cakes</h2>
        <div className="reel" ref={frame}>
          <Frames ref={film} name="frost" count={80} label="Pink icing being piped around a cake, ring by ring" />
        </div>
        <div className="lines">
          {LINES.map(([a, b], i) => (
            <p key={a} ref={(el) => { lines.current[i] = el; }}><strong>{a}</strong> {b}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
