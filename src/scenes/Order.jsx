import { useRef, useState } from 'react';
import { asset, business, occasions, orderKinds } from '../content.js';
import { Sprinkles } from '../lib/Sprinkles.jsx';

const earliest = () => {
  const d = new Date();
  d.setDate(d.getDate() + business.noticeDays);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

function compose(f, picked) {
  const day = f.get('date')
    ? new Date(`${f.get('date')}T12:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : 'not decided yet';

  return [
    `Hello! I'd like to ask about: ${f.get('kind')}.`,
    picked.length && `Flavors: ${picked.join(', ')}`,
    `Date: ${day}`,
    `Occasion: ${f.get('occasion')}`,
    f.get('guests') && `Servings: ${f.get('guests')}`,
    f.get('notes') && `What I have in mind: ${f.get('notes')}`,
    `From: ${f.get('name')}, ${f.get('phone')}, ${f.get('email')}`,
  ].filter(Boolean).join('\n');
}

export default function Order({ picked, toggle }) {
  const fx = useRef(null);
  const section = useRef(null);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const text = compose(new FormData(e.currentTarget), picked);
    setMessage(text);
    setCopied('');
    const a = e.nativeEvent.submitter?.getBoundingClientRect() ?? e.currentTarget.getBoundingClientRect();
    const b = section.current.getBoundingClientRect();
    fx.current?.burst(a.left + a.width / 2 - b.left, a.top - b.top);
    if (business.email) {
      const q = `subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(text)}`;
      location.href = `mailto:${business.email}?${q}`;
    }
  };
  const copy = () => navigator.clipboard.writeText(message)
    .then(() => setCopied('Copied'), () => setCopied('Select the text above to copy it'));

  return (
    <section id="order" className="order" ref={section}>
      <div className="order-grid">
        <div className="order-lead">
          <h2>What are we celebrating?</h2>
          <p>Tell her the day, the number of servings and the look you have in mind. Photos help too: send them on Instagram or by email.</p>
          <img src={asset('img/photo-favours.webp')} loading="lazy" alt="Party favours in dotted bags with pink ‘Galore Company labels" />
        </div>
        <form onSubmit={submit}>
          <fieldset>
            <legend>I'd like</legend>
            {orderKinds.map((k, i) => (
              <label key={k} className="chip"><input type="radio" name="kind" value={k} defaultChecked={i === 0} /><span>{k}</span></label>
            ))}
          </fieldset>
          <div>
            <strong>Flavors</strong>
            <div className="picked">
              {picked.map((n) => <button key={n} type="button" onClick={() => toggle(n)} aria-label={`Remove ${n}`}>{n} <span aria-hidden="true">×</span></button>)}
              <a href="#menu">{picked.length ? 'Add another' : 'Choose from the menu, or describe your own below'}</a>
            </div>
          </div>
          <div className="two">
            <label htmlFor="date">Date<input id="date" name="date" type="date" required min={earliest()} /><small>At least {business.noticeDays} days’ notice</small></label>
            <label htmlFor="guests">Servings<input id="guests" name="guests" type="number" min="1" inputMode="numeric" /></label>
          </div>
          <label htmlFor="occasion">Occasion<select id="occasion" name="occasion">{occasions.map((o) => <option key={o}>{o}</option>)}</select></label>
          <label htmlFor="notes">Colors, design ideas, allergies<textarea id="notes" name="notes" rows="4" /></label>
          <label htmlFor="name">Your name<input id="name" name="name" required autoComplete="name" /></label>
          <div className="two">
            <label htmlFor="phone">Phone<input id="phone" name="phone" type="tel" required autoComplete="tel" /></label>
            <label htmlFor="email">Email<input id="email" name="email" type="email" required autoComplete="email" /></label>
          </div>
          <button className="pill" type="submit">Email my request</button>
          <div aria-live="polite">
            {message && (
              <div className="ready">
                <p>{business.email ? 'Your email app should open with this, ready to send. If it doesn’t, copy it and send it by email, Instagram or Facebook:' : 'Your request is written. It has not been sent, so copy it and send it over:'}</p>
                <pre>{message}</pre>
                <button className="pill ghost" type="button" onClick={copy}>{copied || 'Copy'}</button>
              </div>
            )}
          </div>
        </form>
      </div>
      <footer className="foot">
        <img src={asset('img/logo.webp')} width="660" height="655" loading="lazy" alt="The ‘Galore Company logo" />
        {business.email && <a href={`mailto:${business.email}`}>{business.email}</a>}
        {business.phone && <a href={`tel:${business.phone.replace(/[^\d+]/g, '')}`}>{business.phone}</a>}
        {business.instagram && <a href={`https://instagram.com/${business.instagram}`}>Instagram</a>}
        {business.facebook && <a href={business.facebook}>Facebook</a>}
        {business.area && <span>{business.area}</span>}
        <span>© {new Date().getFullYear()} {business.name}</span>
        <p>{business.kitchen} {business.allergens}</p>
      </footer>
      <Sprinkles ref={fx} idle />
    </section>
  );
}
