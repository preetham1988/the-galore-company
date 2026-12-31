import { useEffect, useState } from 'react';
import { chapters } from '../content.js';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState('');

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setHere(e.target.id);
    }, { rootMargin: '-49% 0px -50% 0px' });
    document.querySelectorAll('main > [id]').forEach((el) => io.observe(el));
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', esc);
    return () => { io.disconnect(); removeEventListener('keydown', esc); };
  }, []);

  return (
    <header className={open ? 'nav open' : 'nav'}>
      <a className="wordmark" href="#top" onClick={() => setOpen(false)} aria-label="The ‘Galore Company, back to top">‘Galore</a>
      <nav id="nav-menu" aria-label="Main">
        {chapters.map(([id, name]) => (
          <a key={id} href={`#${id}`} aria-current={here === id ? 'true' : undefined} onClick={() => setOpen(false)}>{name}</a>
        ))}
      </nav>
      <a className="pill small" href="#order" onClick={() => setOpen(false)}>Order</a>
      <button type="button" className="burger" aria-expanded={open} aria-controls="nav-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
        <i /><i />
      </button>
    </header>
  );
}
