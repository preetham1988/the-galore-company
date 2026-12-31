import wasmUrl from './physics.wasm?url&no-inline';

const FIELD = 96;
let modulePromise;

const load = () => {
  modulePromise ??= fetch(wasmUrl)
    .then((r) => r.arrayBuffer())
    .then((bytes) => WebAssembly.compile(bytes));
  return modulePromise;
};

/** Wraps one Rust `World`. Each has its own WASM instance and memory. */
export async function createWorld({ count, w, h, radius, gravity, drag }) {
  const { exports: rs } = await WebAssembly.instantiate(await load(), {});
  const ptr = rs.world_new(count, w, h, radius, gravity, drag);
  return {
    count,
    step: (dt) => rs.world_step(ptr, dt),
    // Re-wrapped on every read: the view detaches if WASM memory grows.
    read: () => new Float32Array(rs.memory.buffer, rs.world_out(ptr), count * 4),
    pointer: (x, y, force) => rs.world_pointer(ptr, x, y, force),
    burst: (x, y, power) => rs.world_burst(ptr, x, y, power),
    rect: (x, y, rw, rh) => rs.world_rect(ptr, x, y, rw, rh),
    silhouette: (img) => {
      const c = document.createElement('canvas');
      c.width = c.height = FIELD;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.filter = 'blur(1.5px)';
      ctx.drawImage(img, 0, 0, FIELD, FIELD);
      const px = ctx.getImageData(0, 0, FIELD, FIELD).data;
      const field = new Float32Array(rs.memory.buffer, rs.world_field(ptr), FIELD * FIELD);
      for (let i = 0; i < field.length; i++) field[i] = px[i * 4 + 3] / 255;
    },
  };
}
