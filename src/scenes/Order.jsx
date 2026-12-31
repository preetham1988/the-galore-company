import { useRef, useState } from 'react';
import { asset, business, orderKinds } from '../content.js';
import { Sprinkles } from '../lib/Sprinkles.jsx';

const today = () => {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

function compose(f) {
  const day = f.get('date')
    ? new Date(`${f.get('date')}T12:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : 'not decided yet';
  return [
    `Hello! I'd like to ask about: ${f.get('kind')}.`,
    `Date: ${day}`,
    f.get('guests') && `Guests: ${f.get('guests')}`,
    f.get('notes') && `What I have in mind: ${f.get('notes')}`,
    `Reply to: ${f.get('name')}, ${f.get('contact')}`,
  ].filter(Boolean).join('\n');
}

export default function Order() {
  const fx = useRef(null);
  const section = useRef(null);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const text = compose(new FormData(e.currentTarget));
    setMessage(text);
    setCopied('');
    const a = e.nativeEvent.submitter?.getBoundingClientRect() ?? e.currentTarget.getBoundingClientRect();
    const b = section.current.getBoundingClientRect();
    fx.current?.burst(a.left + a.width / 2 - b.left, a.top - b.top);
    if (business.email) {
      const q = `subject=${encodeURIComponent('Cake enquiry')}&body=${encodeURIComponent(text)}`;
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
          <p>Tell her the day, the number of people and the look you have in mind.</p>
          <img src={asset('img/photo-favours.webp')} loading="lazy" alt="Party favours in dotted bags with pink Galore Company labels" />
        </div>
        <form onSubmit={submit}>
          <fieldset>
            <legend>I'd like</legend>
            {orderKinds.map((k, i) => (
              <label key={k} className="chip"><input type="radio" name="kind" value={k} defaultChecked={i === 0} /><span>{k}</span></label>
            ))}
          </fieldset>
          <div className="two">
            <label htmlFor="date">Date<input id="date" name="date" type="date" min={today()} /></label>
            <label htmlFor="guests">Guests<input id="guests" name="guests" type="number" min="1" inputMode="numeric" /></label>
          </div>
          <label htmlFor="notes">Colours, flavours, allergies<textarea id="notes" name="notes" rows="4" /></label>
          <div className="two">
            <label htmlFor="name">Your name<input id="name" name="name" required autoComplete="name" /></label>
            <label htmlFor="contact">Phone or email<input id="contact" name="contact" required /></label>
          </div>
          <button className="pill" type="submit">Write my enquiry</button>
          <div aria-live="polite">
            {message && (
              <div className="ready">
                <p>{business.email ? 'Your email is ready to send. If it did not open, copy this:' : 'Your enquiry is written. It has not been sent, so copy it and send it over:'}</p>
                <pre>{message}</pre>
                <button className="pill ghost" type="button" onClick={copy}>{copied || 'Copy'}</button>
              </div>
            )}
          </div>
        </form>
      </div>
      <footer className="foot">
        <a className="wordmark" href="#top">Galore</a>
        {business.email && <a href={`mailto:${business.email}`}>{business.email}</a>}
        {business.phone && <a href={`tel:${business.phone.replace(/[^\d+]/g, '')}`}>{business.phone}</a>}
        {business.instagram && <a href={`https://instagram.com/${business.instagram}`}>Instagram</a>}
        {business.area && <span>{business.area}</span>}
        <span>© {new Date().getFullYear()} {business.name}</span>
      </footer>
      <Sprinkles ref={fx} idle />
    </section>
  );
}
