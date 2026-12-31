import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { asset } from '../content.js';
import { clamp, reducedMotion, whenNear } from './motion.js';

/** An image sequence that can be scrubbed: call `seek(0..1)`. */
export const Frames = forwardRef(function Frames({ name, count, still = 1, label }, api) {
  const canvas = useRef(null);
  const s = useRef({ imgs: [], want: 0, drawn: -1 });

  const paint = () => {
    const { imgs, want } = s.current;
    // Use the nearest frame that has arrived.
    for (let d = 0; d < count; d++) {
      const i = imgs[want - d]?.ready ? want - d : imgs[want + d]?.ready ? want + d : -1;
      if (i < 0) continue;
      if (i !== s.current.drawn) {
        canvas.current.getContext('2d').drawImage(imgs[i], 0, 0, 464, 832);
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
    const url = (i) => asset(`seq/${name}/${String(i + 1).padStart(3, '0')}.webp`);
    const get = (i) => new Promise((done) => {
      const img = new Image();
      s.current.imgs[i] = img;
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
        await get(s.current.want);
        return;
      }
      // Coarse to fine, so scrubbing works before everything has loaded.
      const order = [];
      for (const step of [16, 8, 4, 2, 1]) {
        for (let i = 0; i < count; i += step) if (!order.includes(i)) order.push(i);
      }
      const worker = async () => { while (order.length && !stop) await get(order.shift()); };
      await Promise.all(Array.from({ length: 6 }, worker));
    });
    return () => { stop = true; off(); };
  }, [name, count, still]);

  return <canvas ref={canvas} width="464" height="832" role="img" aria-label={label} />;
});
