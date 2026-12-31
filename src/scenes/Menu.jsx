import { useState } from 'react';
import { business, flavors } from '../content.js';

const isDeep = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.3 + g * 0.59 + b * 0.11 < 125;
};

export default function Menu({ picked, toggle }) {
  const [tab, setTab] = useState('Cakes');
  const [open, setOpen] = useState(0);
  const list = flavors[tab];
  const color = list[open][2];

  return (
    <section id="menu" className={isDeep(color) ? 'menu deep' : 'menu'} style={{ backgroundColor: color }}>
      <div className="menu-top">
        <h2>Pick a flavor</h2>
        <div className="tabs" role="group" aria-label="Menu">
          {Object.keys(flavors).map((t) => (
            <button key={t} type="button" aria-pressed={t === tab} onClick={() => { setTab(t); setOpen(0); }}>{t}</button>
          ))}
        </div>
      </div>
      <ul key={tab}>
        {list.map(([name, text], i) => {
          const item = `${name} (${tab === 'Cakes' ? 'cake' : 'cupcakes'})`;
          const chosen = picked.includes(item);
          return (
            <li key={name} className={i === open ? 'on' : ''} style={{ '--i': i }}>
              <h3><button type="button" aria-expanded={i === open} onClick={() => setOpen(i)}>{name}</button></h3>
              <div className="more">
                <div>
                  <p>{text}</p>
                  <button className="pill" type="button" aria-pressed={chosen} onClick={() => toggle(item)}>{chosen ? 'Added to your order' : 'Add to my order'}</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="menu-foot">
        <p>Have another pairing in mind? <a href="#order">Ask for a custom flavor.</a></p>
        <p>{business.allergens}</p>
      </div>
    </section>
  );
}
