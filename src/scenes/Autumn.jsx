import { useMemo, useRef } from 'react';
import { asset } from '../content.js';
import { easeOut, lerp, span, useScene } from '../lib/motion.js';

const COUNT = 30;

// The leaves and pumpkins are cut from the photo of the pieces on their
// parchment. They swirl in around a plain cake and settle, and it becomes the
// finished one.
export default function Autumn() {
  const cake = useRef(null);
  const done = useRef(null);
  const copy = useRef(null);
  const bits = useRef([]);
  const plan = useMemo(() => Array.from({ length: COUNT }, (_, i) => {
    const r = (n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
    const src = i % 15;
    return {
      src, from: i * 2.39996 + r(1), far: 0.34 + r(2) * 0.3, spin: (r(3) - 0.5) * 540,
      size: (src > 12 ? 9.5 : 6 + r(4) * 4), delay: r(5) * 0.3,
      // Landing spots along the foot of the cake, and
      // a third of them on top.
      ...(i % 3 === 0
        ? { x: (r(6) - 0.5) * 0.42, y: -0.36 + r(7) * 0.13 }
        : { x: Math.cos(Math.PI * (i / (COUNT - 1))) * 0.44, y: 0.18 + Math.sin(Math.PI * (i / (COUNT - 1))) * 0.25 }),
    };
  }), []);

  const scene = useScene((p, el) => {
    const W = el.clientWidth;
    const H = innerHeight;
    const box = cake.current.offsetWidth;
    const arrive = easeOut(span(p, 0, 0.5));
    cake.current.style.transform = `translate(-50%, -50%) scale(${lerp(0.72, 1, arrive)})`;
    done.current.style.opacity = span(p, 0.36, 0.6);
    copy.current.style.opacity = span(p, 0.6, 0.75);
    copy.current.style.transform = `translateY(${(1 - easeOut(span(p, 0.6, 0.8))) * 40}px)`;
    bits.current.forEach((b, i) => {
      const d = plan[i];
      const t = easeOut(span(p, d.delay, d.delay + 0.42));
      const a = d.from + (1 - t) * 2.2 + p * 0.6;
      const x = lerp(Math.cos(a) * d.far * W * 1.15, d.x * box, t);
      const y = lerp(Math.sin(a) * d.far * H * 1.25, d.y * box, t);
      b.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${d.spin * (1 - t)}deg) scale(${lerp(1.7, 0.9, t)})`;
      // Once landed, each piece hands over to the one on the real cake.
      b.style.opacity = 1 - span(p, 0.5, 0.64);
    });
  });

  return (
    <section className="scene autumn" ref={scene} style={{ '--len': 3.2 }}>
      <div className="stage">
        <div ref={cake} className="autumn-cake">
          <img src={asset('img/cake-autumn-plain.webp')} alt="" loading="lazy" />
          <img ref={done} src={asset('img/cake-autumn.webp')} loading="lazy" alt="White cake ringed with red, orange and gold leaves, small pumpkins and cinnamon sticks" />
        </div>
        {plan.map((d, i) => (
          <img key={i} ref={(el) => { bits.current[i] = el; }} className="bit" src={asset(`img/piece-${d.src}.webp`)} alt="" style={{ width: `clamp(48px, ${d.size}vw, 150px)` }} />
        ))}
        <div className="autumn-copy" ref={copy}>
          <h2>Every leaf, placed by hand.</h2>
          <p>Leaves and pumpkins are shaped one by one in autumn colours, then set around the cake with sticks of cinnamon.</p>
        </div>
      </div>
    </section>
  );
}
