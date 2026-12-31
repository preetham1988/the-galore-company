import { useEffect, useRef } from 'react';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Progress of v between a and b, clamped to 0..1. */
export const span = (v, a, b) => clamp((v - a) / (b - a));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t) => 1 - (1 - t) ** 4;
/** 0 → 1 → 0 across [a, b], holding in the middle. */
export const window01 = (v, a, b, fade = 0.04) => Math.min(span(v, a, a + fade), 1 - span(v, b - fade, b));

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Drives a pinned scene. `draw(p, el)` gets the smoothed scroll progress
 * through the section (0 when it pins, 1 when it lets go). Only scenes near
 * the viewport run. With reduced motion the scene is drawn once, at `still`.
 */
export function useScene(draw, { still = 1, follow = false } = {}) {
  const ref = useRef(null);
  const fn = useRef(draw);
  fn.current = draw;

  useEffect(() => {
    const el = ref.current;
    if (reducedMotion()) {
      const once = () => fn.current(still, el);
      once();
      addEventListener('resize', once);
      return () => removeEventListener('resize', once);
    }
    let raf = 0;
    let shown = -1;
    let last = 0;
    const read = () => {
      const r = el.getBoundingClientRect();
      return follow
        ? clamp((innerHeight - r.top) / (innerHeight + r.height))
        : clamp(-r.top / Math.max(1, r.height - innerHeight));
    };
    const tick = (t) => {
      const dt = Math.min(64, t - last || 16);
      last = t;
      const target = read();
      const next = shown < 0 ? target : lerp(shown, target, 1 - Math.exp(-dt / 90));
      const settled = Math.abs(next - target) < 0.00005;
      if (next !== shown) {
        shown = settled ? target : next;
        fn.current(shown, el);
      }
      raf = requestAnimationFrame(tick);
    };
    fn.current(read(), el);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    }, { rootMargin: '20% 0px' });
    io.observe(el);
    const redraw = () => { shown = -1; };
    addEventListener('resize', redraw);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('resize', redraw);
    };
  }, [still, follow]);

  return ref;
}

/** Calls back once, when the element comes within `margin` of the viewport. */
export function whenNear(el, margin, cb) {
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      io.disconnect();
      cb();
    }
  }, { rootMargin: margin });
  io.observe(el);
  return () => io.disconnect();
}
