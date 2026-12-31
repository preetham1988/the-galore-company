import { useRef } from 'react';
import { asset } from '../content.js';
import { ease, span, useScene } from '../lib/motion.js';
import { Frames } from '../lib/Frames.jsx';
import { Clip } from './Cupcakes.jsx';

const STRIPS = 7;

export default function Loaves() {
  const strips = useRef([]);
  const line = useRef(null);
  const film = useRef(null);

  // The tray photo arrives in slices, from above and below, and closes into a loaf.
  const scene = useScene((p) => {
    strips.current.forEach((el, i) => {
      const t = ease(span(p, 0.06 + (STRIPS - 1 - i) * 0.05, 0.4 + (STRIPS - 1 - i) * 0.05));
      const dir = i % 2 ? 1 : -1;
      el.style.transform = `translateY(${dir * (1 - t) * 108}%)`;
      el.style.left = `${(i / STRIPS) * 100 + (i - (STRIPS - 1) / 2) * (1 - ease(span(p, 0.6, 0.85))) * 0.9}%`;
    });
    const v = span(p, 0.82, 0.95);
    line.current.style.opacity = v;
    line.current.style.transform = `translateY(${(1 - v) * 30}px)`;
  });
  const cut = useScene((p) => film.current.seek(span(p, 0.12, 0.78)), { follow: true });

  return (
    <div id="loaves">
      <section className="scene loaves" ref={scene} style={{ '--len': 3 }}>
        <div className="stage">
          <h2>Loaf cakes</h2>
          <div className="strips" role="img" aria-label="Rows of lemon-yellow loaf slices with piped white icing, each in its own box">
            {Array.from({ length: STRIPS }, (_, i) => (
              <div key={i} ref={(el) => { strips.current[i] = el; }} style={{ left: `${(i / STRIPS) * 100}%` }}>
                <img src={asset('img/photo-loaves.webp')} alt="" loading="lazy" style={{ left: `${-i * 100}%` }} />
              </div>
            ))}
          </div>
          <p className="over" ref={line}>Sliced, piped and boxed, ready to hand round.</p>
        </div>
      </section>
      <section className="pair" ref={cut}>
        <figure>
          <Frames ref={film} name="fruitcake" count={56} still={0.75} label="A dark fruit cake topped with almonds being sliced" />
          <figcaption><strong>Fruit cake.</strong> Dark, sticky and full of fruit, with almonds on top.</figcaption>
        </figure>
        <figure>
          <Clip name="sesame" label="Black sesame seeds being sprinkled over piped cream" />
          <figcaption><strong>Black sesame.</strong> A dark loaf, soft piped cream and a pinch of seeds.</figcaption>
        </figure>
      </section>
    </div>
  );
}
