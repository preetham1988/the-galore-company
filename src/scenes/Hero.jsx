import { useRef } from 'react';
import { asset } from '../content.js';
import { easeOut, span, useScene } from '../lib/motion.js';
import { Sprinkles } from '../lib/Sprinkles.jsx';

// The bakery's own label, brought to life: pink field, peach disc, oxblood name.
export default function Hero() {
  const cake = useRef(null);
  const disc = useRef(null);
  const word = useRef(null);
  const copy = useRef(null);
  const scene = useScene((p) => {
    const out = easeOut(span(p, 0, 1));
    disc.current.style.transform = `translate(-50%, -50%) scale(${1 + p * p * 5})`;
    word.current.style.transform = `translate(-50%, ${-p * 38}%) scale(${1 + p * 0.25})`;
    word.current.style.opacity = 1 - span(p, 0.45, 0.85);
    cake.current.style.transform = `translateX(-50%) translateY(${-out * 6}%) scale(${1 + out * 0.16})`;
    copy.current.style.opacity = 1 - span(p, 0.05, 0.35);
  }, { still: 0 });

  return (
    <section id="top" className="scene hero" ref={scene} style={{ '--len': 1.9 }}>
      <div className="stage">
        <div className="disc" ref={disc} />
        <div className="word" ref={word} aria-hidden="true"><span><i>‘</i>Galore</span></div>
        <img ref={cake} className="hero-cake" src={asset('img/cake-floral.webp')} width="1200" height="1058" alt="Two-tier pink cake with roses, pearls and gold-edged butterflies" />
        <Sprinkles obstacle={cake} />
        <div className="hero-copy" ref={copy}>
          <h1>Custom cakes and desserts, made by hand in Dallas–Fort Worth.</h1>
          <p>
            <a className="pill" href="#order">Order a cake</a>
            <a className="pill ghost" href="#cakes">See the cakes</a>
          </p>
        </div>
      </div>
    </section>
  );
}
