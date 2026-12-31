# The ‘Galore Company

Website for The Galore Company, a cake and dessert bakery. React and Vite, with
a small Rust physics module (compiled to WebAssembly) for the sprinkles and cocoa.

```
npm install
npm run dev      # work on it
npm run build    # writes the finished site to dist/
```

`dist/` is a static site and can go on any host.

## Editing

- `src/content.js`: contact details, reviews, featured cakes, order options.
  Empty contact fields and an empty review list are hidden on the site.
- `src/scenes/`: one file per section, each with its own animation.
- `public/img`, `public/seq`, `public/video`: photos, scroll-driven film frames, clips.
- `physics/`: the Rust solver. The compiled file is committed, so Rust is only
  needed to change it: `rustup target add wasm32-unknown-unknown`, then `npm run physics`.

Visitors who ask their device for reduced motion get a still version of every scene.
