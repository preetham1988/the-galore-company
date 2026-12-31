import { useRef } from 'react';
import { asset } from '../content.js';
import { ease, lerp, span, useScene } from '../lib/motion.js';

// One photo of one slice, cut along its own layers: [left, right] edge heights in %.
const CUTS = [[-2, -2], [22, 27.5], [28, 34], [37.5, 40.5], [57.5, 60], [65, 69], [73, 75], [102, 102]];
const LAYERS = ['Dark sponge', 'Chocolate ganache', 'Golden filling', 'More sponge', 'More ganache', 'More filling', 'And sponge again'];

export default function Chocolate() {
  const parts = useRef([]);
  const labels = useRef([]);
  const slice = useRef(null);
  const title = useRef(null);
  const scene = useScene((p) => {
    const open = ease(span(p, 0.12, 0.5)) * (1 - ease(span(p, 0.8, 0.98)));
    const gap = Math.min(innerHeight * 0.064, 60);
    parts.current.forEach((el, i) => {
      el.style.transform = `translateY(${(i - 3) * gap * open}px)`;
      const v = span(p, 0.3 + i * 0.03, 0.4 + i * 0.03) * (1 - span(p, 0.78, 0.84));
      const l = labels.current[i];
      l.style.opacity = v;
      l.style.transform = `translate(${(1 - v) * 30}px, ${(i - 3) * gap * open}px)`;
    });
    slice.current.style.transform = `rotate(${lerp(-25.5, 0, ease(span(p, 0, 0.2)))}deg) scale(${lerp(1, 0.86, open)})`;
    title.current.style.opacity = 1 - open * 0.999;
  }, { still: 0.6 });

  return (
    <section id="chocolate" className="scene chocolate" ref={scene} style={{ '--len': 4 }}>
      <div className="stage">
        <h2 ref={title}>Chocolate, all the way down.</h2>
        <div className="exploded">
          <div className="slice" ref={slice} role="img" aria-label="A slice of layered chocolate cake with ganache and a golden filling">
            {LAYERS.map((name, i) => {
              const [a, b] = [CUTS[i], CUTS[i + 1]];
              return <img key={name} ref={(el) => { parts.current[i] = el; }} src={asset('img/cake-slice.webp')} alt="" loading="lazy"
                style={{ clipPath: `polygon(0 ${a[0]}%, 100% ${a[1]}%, 100% ${b[1] + 0.15}%, 0 ${b[0] + 0.15}%)` }} />;
            })}
          </div>
          <ol>
            {LAYERS.map((name, i) => {
              const top = (Math.max(0, CUTS[i][1]) + Math.min(100, CUTS[i + 1][1])) / 2;
              return <li key={name} ref={(el) => { labels.current[i] = el; }} style={{ top: `${lerp(7, 93, top / 100)}%` }}>{name}</li>;
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
