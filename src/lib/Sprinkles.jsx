import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { createWorld } from './physics.js';
import { reducedMotion } from './motion.js';

const KINDS = {
  sprinkles: { density: 1 / 3600, max: 420, radius: 5, gravity: 0.05, drag: 0.985, colors: ['#7d1519', '#e8639b', '#fff6ee', '#f9cfa4', '#d9a521'], long: 11, thick: 4.6 },
  cocoa: { density: 1 / 1000, max: 1300, radius: 1.5, gravity: 0.02, drag: 0.96, colors: ['#4a2716', '#6b3a20', '#8a5230'], long: 0.6, thick: 2 },
};

/**
 * Canvas shower driven by the Rust solver. `obstacle` is a ref to an <img>
 * whose silhouette the sprinkles bounce off. With `idle`, nothing falls until
 * `burst()` is called.
 */
export const Sprinkles = forwardRef(function Sprinkles({ kind = 'sprinkles', obstacle, idle = false }, api) {
  const canvas = useRef(null);
  const world = useRef(null);
  const live = useRef(!idle);

  useImperativeHandle(api, () => ({
    burst(x, y) {
      if (!world.current) return;
      live.current = true;
      world.current.burst(x, y, 17);
      if (idle) setTimeout(() => { live.current = false; }, 5000);
    },
  }), [idle]);

  useEffect(() => {
    if (reducedMotion()) return undefined;
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    const k = KINDS[kind];
    let raf = 0;
    let last = 0;
    let gone = false;
    let visible = false;
    let size = [0, 0];
    let build = 0;

    const place = () => {
      const img = obstacle?.current;
      if (!img || !world.current) return;
      const a = img.getBoundingClientRect();
      const b = cv.getBoundingClientRect();
      world.current.rect(a.left - b.left, a.top - b.top, a.width, a.height);
    };

    const make = async () => {
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (!w || !h || (w === size[0] && Math.abs(h - size[1]) < 120)) return;
      size = [w, h];
      const id = ++build;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      const next = await createWorld({ ...k, w, h, count: Math.min(k.max, Math.round(w * h * k.density)) });
      const img = obstacle?.current;
      if (img) {
        await img.decode().catch(() => {});
        next.silhouette(img);
      }
      if (gone || id !== build) return;
      world.current = next;
    };

    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      const wd = world.current;
      if (!wd) return;
      ctx.clearRect(0, 0, size[0], size[1]);
      if (!live.current) return;
      place();
      wd.step(Math.min(0.033, (t - last) / 1000 || 0.016));
      last = t;
      const p = wd.read();
      const n = k.colors.length;
      ctx.lineWidth = k.thick;
      for (let c = 0; c < n; c++) {
        ctx.strokeStyle = k.colors[c];
        for (let i = c; i < wd.count; i += n) {
          const o = i * 4;
          if (p[o + 1] < -12) continue;
          const dx = (Math.cos(p[o + 2]) * k.long) / 2;
          const dy = (Math.sin(p[o + 2]) * k.long) / 2;
          ctx.globalAlpha = p[o + 3];
          ctx.beginPath();
          ctx.moveTo(p[o] - dx, p[o + 1] - dy);
          ctx.lineTo(p[o] + dx, p[o + 1] + dy);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    const move = (e) => {
      if (!visible || !world.current) return;
      const b = cv.getBoundingClientRect();
      world.current.pointer(e.clientX - b.left, e.clientY - b.top, 1.1);
    };
    const leave = () => world.current?.pointer(-9999, -9999, 0);

    make().catch(() => {}); // The page is complete without the shower.
    const ro = new ResizeObserver(() => make().catch(() => {}));
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(tick);
    });
    io.observe(cv);
    addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
    };
  }, [kind, obstacle]);

  return <canvas ref={canvas} className="sprinkles" aria-hidden="true" />;
});
