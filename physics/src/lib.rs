//! Sprinkle physics for the Galore website.
//!
//! A small position-based solver: particles fall, bump into each other through
//! a uniform grid, slide off the silhouette of a real cake (passed in as a
//! blurred alpha field) and scatter away from the pointer. No dependencies and
//! no JS glue: the page reads particle positions straight out of WASM memory.

const FIELD_W: usize = 96;
const FIELD_H: usize = 96;
/// Floats per particle in the output buffer: x, y, angle, life (0..1).
const STRIDE: usize = 4;

#[derive(Clone, Copy, Default)]
struct Particle {
    x: f32,
    y: f32,
    px: f32,
    py: f32,
    angle: f32,
    spin: f32,
    age: f32,
    ttl: f32,
}

pub struct World {
    w: f32,
    h: f32,
    radius: f32,
    gravity: f32,
    drag: f32,
    seed: u32,
    parts: Vec<Particle>,
    out: Vec<f32>,
    /// Blurred cake silhouette, and where it sits on the stage.
    field: Vec<f32>,
    rect: [f32; 4],
    pointer: [f32; 3],
    heads: Vec<i32>,
    next: Vec<i32>,
}

impl World {
    pub fn new(count: usize, w: f32, h: f32, radius: f32, gravity: f32, drag: f32) -> Self {
        let mut world = World {
            w,
            h,
            radius: radius.max(0.5),
            gravity,
            drag,
            seed: 0x9E37_79B9,
            parts: vec![Particle::default(); count],
            out: vec![0.0; count * STRIDE],
            field: vec![0.0; FIELD_W * FIELD_H],
            rect: [0.0; 4],
            pointer: [-9999.0, -9999.0, 0.0],
            heads: Vec::new(),
            next: vec![-1; count],
        };
        for i in 0..count {
            // Start above the stage at staggered heights so they arrive as a shower.
            let y = -world.rand() * h * 1.6 - 10.0;
            world.spawn(i, y);
        }
        world
    }

    fn rand(&mut self) -> f32 {
        self.seed ^= self.seed << 13;
        self.seed ^= self.seed >> 17;
        self.seed ^= self.seed << 5;
        (self.seed >> 8) as f32 / 16_777_216.0
    }

    fn spawn(&mut self, i: usize, y: f32) {
        let x = self.rand() * self.w;
        let drift = (self.rand() - 0.5) * 0.8;
        self.parts[i] = Particle {
            x,
            y,
            px: x - drift,
            py: y - 1.0,
            angle: self.rand() * 6.283,
            spin: (self.rand() - 0.5) * 0.16,
            age: 0.0,
            ttl: 7.0 + self.rand() * 9.0,
        };
    }

    fn sample(&self, u: f32, v: f32) -> f32 {
        let x = (u * FIELD_W as f32) as i32;
        let y = (v * FIELD_H as f32) as i32;
        if x < 0 || y < 0 || x >= FIELD_W as i32 || y >= FIELD_H as i32 {
            return 0.0;
        }
        self.field[y as usize * FIELD_W + x as usize]
    }

    /// Push a particle out of the cake along the silhouette's gradient.
    fn collide_field(&self, p: &mut Particle) {
        let [rx, ry, rw, rh] = self.rect;
        if rw <= 0.0 || rh <= 0.0 {
            return;
        }
        let (u, v) = ((p.x - rx) / rw, (p.y - ry) / rh);
        let d = self.sample(u, v);
        if d < 0.5 {
            return;
        }
        let e = 2.0 / FIELD_W as f32;
        let gx = self.sample(u + e, v) - self.sample(u - e, v);
        let gy = self.sample(u, v + e) - self.sample(u, v - e);
        let len = (gx * gx + gy * gy).sqrt();
        if len < 0.02 {
            return; // Deep inside: it is simply falling in front of the cake.
        }
        let push = (d - 0.5) * self.radius * 3.0;
        p.x -= gx / len * push;
        p.y -= gy / len * push;
        // Icing is sticky: lose most of the speed on contact.
        p.px += (p.x - p.px) * 0.35;
        p.py += (p.y - p.py) * 0.35;
        p.spin *= 0.8;
    }

    pub fn step(&mut self, dt: f32) {
        let dt = dt.clamp(0.0, 1.0 / 30.0);
        let scale = dt * 60.0;
        let r = self.radius;

        for i in 0..self.parts.len() {
            let mut p = self.parts[i];
            if p.y > -r {
                p.age += dt;
            }
            if p.age > p.ttl || p.y > self.h + 60.0 {
                let y = -10.0 - self.rand() * self.h * 0.4;
                self.spawn(i, y);
                continue;
            }
            let (vx, vy) = ((p.x - p.px) * self.drag, (p.y - p.py) * self.drag);
            p.px = p.x;
            p.py = p.y;
            p.x += vx;
            p.y += vy + self.gravity * scale * scale;
            p.angle += p.spin * scale;

            let (dx, dy) = (p.x - self.pointer[0], p.y - self.pointer[1]);
            let reach = 90.0;
            let d2 = dx * dx + dy * dy;
            if self.pointer[2] > 0.0 && d2 < reach * reach && d2 > 0.01 {
                let d = d2.sqrt();
                let f = (1.0 - d / reach) * self.pointer[2] * scale;
                p.x += dx / d * f;
                p.y += dy / d * f;
                p.spin += (dx / d) * 0.01;
            }
            self.parts[i] = p;
        }

        self.collide_pairs();

        for i in 0..self.parts.len() {
            let mut p = self.parts[i];
            self.collide_field(&mut p);
            let floor = self.h - r;
            if p.y > floor {
                p.y = floor;
                p.px += (p.x - p.px) * 0.4;
                p.py = p.y;
                p.spin *= 0.7;
            }
            p.x = p.x.clamp(r, (self.w - r).max(r));
            self.parts[i] = p;
            let fade_in = (p.age * 3.0).min(1.0);
            let fade_out = (p.ttl - p.age).clamp(0.0, 1.0);
            let o = &mut self.out[i * STRIDE..i * STRIDE + STRIDE];
            o.copy_from_slice(&[p.x, p.y, p.angle, fade_in.min(fade_out)]);
        }
    }

    fn collide_pairs(&mut self) {
        let cell = self.radius * 2.0;
        let cols = (self.w / cell) as i32 + 1;
        let rows = (self.h / cell) as i32 + 2;
        self.heads.clear();
        self.heads.resize((cols * rows) as usize, -1);

        for i in 0..self.parts.len() {
            let (x, y) = (self.parts[i].x, self.parts[i].y);
            self.next[i] = -1;
            if y < 0.0 {
                continue;
            }
            let cx = ((x / cell) as i32).clamp(0, cols - 1);
            let cy = ((y / cell) as i32).clamp(0, rows - 1);
            for ny in (cy - 1).max(0)..=(cy + 1).min(rows - 1) {
                for nx in (cx - 1).max(0)..=(cx + 1).min(cols - 1) {
                    let mut j = self.heads[(ny * cols + nx) as usize];
                    while j >= 0 {
                        self.separate(i, j as usize, cell);
                        j = self.next[j as usize];
                    }
                }
            }
            let c = (cy * cols + cx) as usize;
            self.next[i] = self.heads[c];
            self.heads[c] = i as i32;
        }
    }

    fn separate(&mut self, i: usize, j: usize, min: f32) {
        let dx = self.parts[i].x - self.parts[j].x;
        let dy = self.parts[i].y - self.parts[j].y;
        let d2 = dx * dx + dy * dy;
        if d2 >= min * min || d2 < 1e-6 {
            return;
        }
        let d = d2.sqrt();
        let k = (min - d) / d * 0.4;
        self.parts[i].x += dx * k;
        self.parts[i].y += dy * k;
        self.parts[j].x -= dx * k;
        self.parts[j].y -= dy * k;
    }

    /// Throw everything upwards from a point, for the order confirmation.
    pub fn burst(&mut self, x: f32, y: f32, power: f32) {
        for i in 0..self.parts.len() {
            let a = -1.5708 + (self.rand() - 0.5) * 2.4;
            let v = power * (0.35 + self.rand() * 0.65);
            let ttl = 2.5 + self.rand() * 3.0;
            let p = &mut self.parts[i];
            p.x = x;
            p.y = y;
            p.px = x - a.cos() * v;
            p.py = y - a.sin() * v;
            p.age = 0.34;
            p.ttl = ttl;
        }
    }
}

// ---- C ABI used by src/lib/physics.js ----

#[no_mangle]
pub extern "C" fn world_new(n: u32, w: f32, h: f32, r: f32, g: f32, drag: f32) -> *mut World {
    Box::into_raw(Box::new(World::new(n as usize, w, h, r, g, drag)))
}

/// # Safety
/// `world` must come from `world_new` and must not be used afterwards.
#[no_mangle]
pub unsafe extern "C" fn world_free(world: *mut World) {
    drop(Box::from_raw(world));
}

/// # Safety
/// `world` must be a live pointer from `world_new` (true for every fn below).
#[no_mangle]
pub unsafe extern "C" fn world_step(world: *mut World, dt: f32) {
    (*world).step(dt);
}

/// # Safety
/// See `world_step`.
#[no_mangle]
pub unsafe extern "C" fn world_out(world: *mut World) -> *const f32 {
    (*world).out.as_ptr()
}

/// # Safety
/// See `world_step`. The buffer holds 96 x 96 floats.
#[no_mangle]
pub unsafe extern "C" fn world_field(world: *mut World) -> *mut f32 {
    (*world).field.as_mut_ptr()
}

/// # Safety
/// See `world_step`.
#[no_mangle]
pub unsafe extern "C" fn world_rect(world: *mut World, x: f32, y: f32, w: f32, h: f32) {
    (*world).rect = [x, y, w, h];
}

/// # Safety
/// See `world_step`.
#[no_mangle]
pub unsafe extern "C" fn world_pointer(world: *mut World, x: f32, y: f32, force: f32) {
    (*world).pointer = [x, y, force];
}

/// # Safety
/// See `world_step`.
#[no_mangle]
pub unsafe extern "C" fn world_burst(world: *mut World, x: f32, y: f32, power: f32) {
    (*world).burst(x, y, power);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn particles_settle_inside_the_stage() {
        let mut w = World::new(200, 400.0, 300.0, 4.0, 0.2, 0.99);
        for _ in 0..600 {
            w.step(1.0 / 60.0);
        }
        for p in &w.parts {
            assert!(p.x.is_finite() && p.y.is_finite());
            assert!(p.x >= 4.0 && p.x <= 396.0);
            assert!(p.y <= 296.0 + 0.01);
        }
    }

    #[test]
    fn particles_land_on_the_silhouette() {
        let mut w = World::new(1, 100.0, 100.0, 2.0, 0.2, 0.99);
        // Solid lower half with a soft edge.
        for y in 0..FIELD_H {
            for x in 0..FIELD_W {
                w.field[y * FIELD_W + x] = ((y as f32 - 40.0) / 16.0).clamp(0.0, 1.0);
            }
        }
        w.rect = [0.0, 0.0, 100.0, 100.0];
        w.parts[0] = Particle { x: 50.0, y: 10.0, px: 50.0, py: 10.0, ttl: 99.0, ..Default::default() };
        for _ in 0..400 {
            w.step(1.0 / 60.0);
        }
        assert!(w.parts[0].y < 62.0, "fell through to {}", w.parts[0].y);
    }

    #[test]
    fn pointer_pushes_particles_away() {
        let mut w = World::new(1, 200.0, 200.0, 2.0, 0.0, 1.0);
        w.parts[0] = Particle { x: 110.0, y: 100.0, px: 110.0, py: 100.0, ttl: 99.0, ..Default::default() };
        w.pointer = [100.0, 100.0, 3.0];
        w.step(1.0 / 60.0);
        assert!(w.parts[0].x > 110.0);
    }
}
