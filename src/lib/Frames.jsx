import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { asset } from '../content.js';
import { clamp, reducedMotion, whenNear } from './motion.js';

// Frames are packed eight to a sheet, four across and two down.
const W = 464;
const H = 832;
const PER = 8;

/** An image sequence that can be scrubbed: call `seek(0..1)`. */
export const Frames = forwardRef(function Frames({ name, count, still = 1, label }, api) {
  const canvas = useRef(null);
  const s = useRef({ sheets: [], want: 0, drawn: -1 });

  const paint = () => {
    const { sheets, want } = s.current;
    const ready = (i) => i >= 0 && i < count && sheets[Math.floor(i / PER)]?.ready;
    // Use the nearest frame that has arrived.
    for (let d = 0; d < count; d++) {
      const i = ready(want - d) ? want - d : ready(want + d) ? want + d : -1;
      if (i < 0) continue;
      if (i !== s.current.drawn) {
        const n = i % PER;
        canvas.current.getContext('2d').drawImage(sheets[Math.floor(i / PER)], (n % 4) * W, Math.floor(n / 4) * H, W, H, 0, 0, W, H);
        s.current.drawn = i;
      }
      return;
    }
  };

  useImperativeHandle(api, () => ({
    seek(p) {
      s.current.want = Math.round(clamp(p) * (count - 1));
      paint();
    },
  }));

  useEffect(() => {
    let stop = false;
    const url = (i) => asset(`seq/${name}-${String(i + 1).padStart(2, '0')}.webp`);
    const get = (i) => new Promise((done) => {
      const img = new Image();
      s.current.sheets[i] = img;
      img.onload = () => {
        img.ready = true;
        if (!stop) paint();
        done();
      };
      img.onerror = done;
      img.src = url(i);
    });
    const off = whenNear(canvas.current, '200% 0px', async () => {
      if (reducedMotion()) {
        s.current.want = Math.round(still * (count - 1));
        await get(Math.floor(s.current.want / PER));
        return;
      }
      // First sheet, then every other one, so scrubbing works early.
      const all = Array.from({ length: Math.ceil(count / PER) }, (_, i) => i);
      const order = [...all.filter((i) => i % 2 === 0), ...all.filter((i) => i % 2)];
      const worker = async () => { while (order.length && !stop) await get(order.shift()); };
      await Promise.all(Array.from({ length: 3 }, worker));
    });
    return () => { stop = true; off(); };
  }, [name, count, still]);

  return <canvas ref={canvas} width="464" height="832" role="img" aria-label={label} />;
});
