import { useRef } from 'react';
import { asset, showpieces } from '../content.js';
import { clamp, ease, lerp, useScene } from '../lib/motion.js';

const N = showpieces.length;

// Cakes ride a turntable. Scroll turns it, and the room takes each cake's colour.
export default function Turntable() {
  const stage = useRef(null);
  const cakes = useRef([]);
  const notes = useRef([]);
  const scene = useScene((p) => {
    // Rest on each cake, then turn to the next.
    const raw = p * (N - 1 + 0.8) - 0.4;
    const at = clamp(raw, 0, N - 1);
    const i = Math.min(N - 2, Math.floor(at));
    const turn = i + ease(clamp((at - i - 0.18) / 0.64));
    const a = showpieces[i].ground;
    const b = showpieces[i + 1].ground;
    stage.current.style.backgroundColor = `rgb(${a.map((v, c) => Math.round(lerp(v, b[c], turn - i))).join(',')})`;

    const radius = Math.min(stage.current.clientWidth * 0.46, 760);
    cakes.current.forEach((el, k) => {
      const angle = (k - turn) * ((Math.PI * 2) / N);
      const depth = (Math.cos(angle) + 1) / 2;
      el.style.transform = `translateX(-50%) translateX(${Math.sin(angle) * radius}px) translateY(${(1 - depth) * -16}%) scale(${lerp(0.36, 1, depth)})`;
      el.style.zIndex = Math.round(depth * 100);
      el.style.opacity = lerp(0.35, 1, clamp(depth * 1.6 - 0.4));
      const near = clamp(1 - Math.abs(k - turn) * 2.6);
      notes.current[k].style.opacity = near;
      notes.current[k].style.transform = `translateY(${(k - turn) * 50}px)`;
    });
  }, { still: 0 });

  return (
    <section className="scene turntable" ref={scene} style={{ '--len': 4 }}>
      <div className="stage" ref={stage}>
        <div className="plate" />
        {showpieces.map((c, k) => (
          <img key={c.name} ref={(el) => { cakes.current[k] = el; }} src={asset(c.img)} alt={c.alt} loading="lazy"
            style={{ aspectRatio: c.ratio, '--w': c.size }} />
        ))}
        <div className="notes">
          {showpieces.map((c, k) => (
            <div key={c.name} ref={(el) => { notes.current[k] = el; }}>
              <h3>{c.name}</h3>
              <p>{c.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
