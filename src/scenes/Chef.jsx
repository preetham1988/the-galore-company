import { useRef } from 'react';
import { asset, reviews } from '../content.js';
import { lerp, span, useScene } from '../lib/motion.js';

const PLEDGE = 'Every cake begins the same way: organic ingredients, a clean bowl, and a chef who cares how it looks as much as how it tastes.'.split(' ');

export function Organic() {
  const words = useRef([]);
  const scene = useScene((p) => {
    words.current.forEach((el, i) => {
      el.style.opacity = lerp(0.16, 1, span(p * (PLEDGE.length + 9), i, i + 7));
    });
  });
  return (
    <section className="scene organic" ref={scene} style={{ '--len': 2.2 }}>
      <div className="stage">
        <p>{PLEDGE.map((w, i) => <span key={i} ref={(el) => { words.current[i] = el; }}>{w} </span>)}</p>
      </div>
    </section>
  );
}

export function Chef() {
  const img = useRef(null);
  const scene = useScene((p) => {
    img.current.style.transform = `translateY(${lerp(-5, 5, p)}%) scale(1.12)`;
  }, { follow: true, still: 0.5 });
  return (
    <section id="chef" className="chef" ref={scene}>
      <figure><img ref={img} src={asset('img/photo-chef.webp')} loading="lazy" alt="The chef smiling behind trays of individual tiramisu cups" /></figure>
      <div>
        <h2>One chef. Her hands on everything.</h2>
        <p>She bakes, pipes and places every last petal herself, with an eye for colour that shows in each finished cake.</p>
        <p>She works only with organic ingredients, and every cake on this page is her own.</p>
        <a className="pill" href="#order">Ask her to make yours</a>
      </div>
    </section>
  );
}

export function Reviews() {
  if (!reviews.length) return null;
  return (
    <section id="reviews" className="reviews">
      <h2>Kind words</h2>
      <div>
        {reviews.map((r) => (
          <blockquote key={r.name + r.quote}><p>{r.quote}</p><footer>{r.name}{r.occasion && `, ${r.occasion}`}</footer></blockquote>
        ))}
      </div>
    </section>
  );
}
