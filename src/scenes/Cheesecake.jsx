import { useRef } from 'react';
import { asset } from '../content.js';
import { ease, lerp, span, useScene } from '../lib/motion.js';

const COOL = [253, 243, 208];
const HOT = [226, 140, 48];

// Scroll is the oven: colour creeps in from the edges until the top is burnished.
export default function Cheesecake() {
  const stage = useRef(null);
  const pale = useRef(null);
  const cake = useRef(null);
  const a = useRef(null);
  const b = useRef(null);
  const scene = useScene((p) => {
    const bake = span(p, 0.12, 0.78);
    const r = lerp(125, -30, ease(bake));
    const mask = `radial-gradient(ellipse 62% 70% at 52% 40%, #000 ${r}%, transparent ${r + 34}%)`;
    pale.current.style.maskImage = mask;
    pale.current.style.webkitMaskImage = mask;
    stage.current.style.backgroundColor = `rgb(${COOL.map((v, i) => Math.round(lerp(v, HOT[i], ease(bake)))).join(',')})`;
    cake.current.style.transform = `translate(-50%, -46%) scale(${lerp(0.86, 1.04, bake)}) rotate(${lerp(-7, 3, p)}deg)`;
    a.current.style.opacity = 1 - span(p, 0.3, 0.42);
    b.current.style.opacity = span(p, 0.62, 0.76);
  });

  return (
    <section id="cheesecake" className="scene cheesecake" ref={scene} style={{ '--len': 3.4 }}>
      <div className="stage" ref={stage}>
        <div className="swap">
          <h2 ref={a}>Basque cheesecake</h2>
          <p ref={b}>Burnt on purpose.</p>
        </div>
        <div className="bake" ref={cake} role="img" aria-label="A burnt Basque cheesecake turning from pale to deep golden brown">
          <img src={asset('img/cake-basque.webp')} alt="" loading="lazy" />
          <img ref={pale} src={asset('img/cake-basque-pale.webp')} alt="" loading="lazy" />
        </div>
      </div>
    </section>
  );
}
