'use client';

// Personal banker and consultation (spec #13): the form only, the contact list was taken out on 16 Dec 2026. Soft gray fields
// in pairs, so every box stands on the same two columns. How to reach you comes first.
// Prototype only: checks the fields in the browser and confirms; nothing is sent.
import { useEffect, useRef, useState } from 'react';
import Field from '../../../components/Field';
import SectionHeading from '../../../components/SectionHeading';
import styles from '../emigrants.module.css';
import { useFieldsLook } from '../grid/lines';
import f from './booking.module.css';
import Emblem from './Emblem';
import k from './field-looks.module.css';
import { onDay } from './When';
import { CHANNELS, Channel, Consent, Country, Name, Phone, Send, Surname, Time, Topic, Zone, useBooking } from './parts';

function Form() {
  const b = useBooking(), look = useFieldsLook();
  const [sent, setSent] = useState(null);
  const form = useRef(null), done = useRef(null);
  useEffect(() => { if (sent) done.current.focus({ preventScroll: true }); }, [sent]);

  function submit(event) {
    event.preventDefault();
    setSent({ by: CHANNELS.find(c => c.id === b.channel).by, when: `${onDay(b.day)}, ${b.from}`, tbilisi: b.tbilisi, height: form.current.offsetHeight });
  }
  // Not the browser's bubbles, which speak the browser's language: each field has its own line (Field's `error`). The first one gets the focus.
  function explain(event) {
    event.preventDefault();
    if (event.target === form.current.querySelector(':invalid')) event.target.focus();
  }
  // As tall as the form was, so the page does not jump
  if (sent) return <div ref={done} className={`${f.form} ${f.sent}`} style={{ minHeight: sent.height }} role="status" tabIndex={-1}>
    <h3>მოთხოვნა მიღებულია</h3>
    <p>ვიდეოზარი ბანკირთან: <span>{sent.when}</span> შენი დროით (<span>{sent.tbilisi}</span> თბილისში). დაგიკავშირდებით {sent.by}.</p>
    <button type="button" className={f.back} onClick={() => setSent(null)}>ახალი მოთხოვნა</button>
  </div>;
  return <form ref={form} className={`${f.form} ${k.form}`} data-fields={look ?? undefined} onSubmit={submit} onInvalidCapture={explain}>
    <Channel b={b} />
    <div className={f.group}><Name /><Surname /><Country b={b} /><Phone b={b} /><Topic b={b} /><Time b={b} />
      {b.countryId === 'other' && <Field as="div" className={f.wide}><Zone b={b} /></Field>}
    </div>
    <div className={f.end}><Consent /><Send /></div>
  </form>;
}

export default function Booking() {
  return <section className={`${styles.section} ${f.booking}`} id="booking" tabIndex={-1} aria-labelledby="booking-heading">
    <div className={f.heading}><SectionHeading id="booking-heading" title="ვიდეოზარი პირად ბანკირთან" /></div>
    <Form />
    <Emblem />
  </section>;
}
