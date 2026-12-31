import { useEffect, useRef } from 'react';
import { asset } from '../content.js';
import { ease, lerp, span, useScene } from '../lib/motion.js';

// Where the six cupcakes sit in the photo, as fractions of its width and height.
const CUPS = [
  [0.183, 0.53, 0.13], [0.44, 0.475, 0.12], [0.587, 0.565, 0.128],
  [0.32, 0.64, 0.145], [0.787, 0.695, 0.152], [0.49, 0.805, 0.17],
];
const BATCH = 'Hazelnut, biscoff, walnut and chocolate.';

function Clip({ name, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={asset(`video/${name}.mp4`)} poster={asset(`video/${name}.webp`)} muted loop playsInline preload="none" aria-label={label} />;
}
export { Clip };

// Six holes open like a cupcake tin, one over each cupcake, then grow into the photo.
export default function Cupcakes() {
  const canvas = useRef(null);
  const copy = useRef(null);
  const photo = useRef(null);
  const last = useRef(0);

  const draw = (p) => {
    last.current = p;
    const cv = canvas.current;
    const img = photo.current;
    if (!img?.complete || !img.naturalWidth) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [cv.clientWidth, cv.clientHeight];
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const zoom = ease(span(p, 0.38, 0.66)); // the tray moves in…
    const grow = ease(span(p, 0.54, 0.86)); // …then the holes swallow the screen
    const fit = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    // Start with the whole tray in view, end on a full-bleed crop.
    const small = Math.min((w * 0.94) / img.naturalWidth, (h * 0.86) / (img.naturalHeight * 0.56));
    const s = lerp(Math.min(small, fit), fit, zoom);
    const [iw, ih] = [img.naturalWidth * s, img.naturalHeight * s];
    const x = (w - iw) / 2;
    const y = lerp(h * 0.54 - ih * 0.64, Math.min(0, Math.max(h - ih, h * 0.6 - ih * 0.66)), zoom);
    ctx.save();
    ctx.beginPath();
    CUPS.forEach(([cx, cy, r], i) => {
      const open = ease(span(p, i * 0.045, 0.16 + i * 0.045));
      const R = iw * r * 0.93 * open + grow * grow * Math.hypot(w, h);
      if (R <= 0) return;
      ctx.moveTo(x + cx * iw + R, y + cy * ih);
      ctx.arc(x + cx * iw, y + cy * ih, R, 0, 7);
    });
    ctx.clip();
    ctx.drawImage(img, x, y, iw, ih);
    ctx.restore();
    const v = span(p, 0.84, 0.94);
    copy.current.style.opacity = v;
    copy.current.style.transform = `translateY(${(1 - v) * 30}px)`;
  };
  const scene = useScene(draw);

  return (
    <div id="cupcakes">
      <section className="scene cupcakes" ref={scene} style={{ '--len': 3.4 }}>
        <div className="stage">
          <h2>Cupcakes</h2>
          <img ref={photo} hidden src={asset('img/photo-hazelnut.webp')} alt="" onLoad={() => draw(last.current)} />
          <canvas ref={canvas} role="img" aria-label="Six cupcakes topped with buttercream and candied hazelnuts" />
          <p className="over" ref={copy}>Soft sponge, smooth buttercream, a good crunch on top.</p>
        </div>
      </section>
      <section className="batch">
        <h3>{BATCH}</h3>
        <div className="row">
          <figure><img src={asset('img/photo-biscoff.webp')} loading="lazy" alt="Cupcakes with swirled icing, some with a biscoff biscuit on top" /></figure>
          <figure><Clip name="cupcakes" label="Rows of chocolate cupcakes with candied walnuts" /></figure>
          <figure><img src={asset('img/photo-muffins.webp')} loading="lazy" alt="A tin of dark chocolate muffins" /></figure>
        </div>
      </section>
    </div>
  );
}
