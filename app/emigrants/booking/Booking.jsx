'use client';

// Personal banker and consultation (spec #13): the form only, the contact list was taken out on 16 Dec 2026.
// Under review, in DialKit (../grid/BookingPanel.jsx) or by address: how a field looks (?field=, the last block of booking.module.css).
// An earlier form opens only by address (?form=picks). When a field is picked, delete the others, BookingPanel, FIELDS and FORMS in ../grid/review.jsx.
// Prototype only: checks the fields in the browser and confirms; nothing is sent.
import { useEffect, useRef, useState } from 'react';
import { FIELDS, useReview } from '../grid/review';
import styles from '../emigrants.module.css';
import f from './booking.module.css';
import Emblem from './Emblem';
import { onDay } from './When';
import { CHANNELS, Channel, ChannelPicks, Consent, Country, Late, Name, Phone, Send, Surname, Time, TimePicks, Topic, Topics, Zone, useBooking } from './parts';

/* Fable: no card, soft gray fields. Pairs throughout, so every box stands on the same two columns. How to reach you comes first. */
const Soft = ({ b }) => <>
  <Channel b={b} />
  <div className={f.group}><Name /><Surname /><Country b={b} /><Phone b={b} /><Topic b={b} /><Time b={b} />
    {(b.countryId === 'other' || b.afterHours) && <div className={`${f.field} ${f.wide}`}><Zone b={b} /><Late b={b} /></div>}
  </div>
  <div className={f.end}><Consent /><Send /></div>
</>;

/* Shift Nudge: on the left you only press, and every answer is the same gray pill; on the right you only type, in white fields */
const Picks = ({ b }) => <>
  <div className={f.side}><Topics /><ChannelPicks b={b} /><TimePicks b={b} /></div>
  <div className={f.side}><div className={f.group}><Name /><Surname /><Country b={b} /><Phone b={b} /></div><div className={f.end}><Consent /><Send /></div></div>
</>;

const LOOKS = { soft: Soft, picks: Picks };

function Form({ look }) {
  const Look = LOOKS[look];
  const b = useBooking();
  const [sent, setSent] = useState(null);
  const form = useRef(null), done = useRef(null);
  useEffect(() => { if (sent) done.current.focus({ preventScroll: true }); }, [sent]);

  function submit(event) {
    event.preventDefault();
    setSent({ by: CHANNELS.find(c => c.id === b.channel).by, when: b.day ? `${onDay(b.day)}, ${b.from}` : `${b.from}–${b.to}`, tbilisi: b.tbilisi, height: form.current.offsetHeight });
  }
  // As tall as the form was, so the page does not jump
  if (sent) return <div ref={done} className={`${f.form} ${f.sent}`} style={{ minHeight: sent.height }} role="status" tabIndex={-1}>
    <h3>მოთხოვნა მიღებულია</h3>
    <p>ბანკირი დაგიკავშირდება {sent.by}, <span>{sent.when}</span> შენი დროით (<span>{sent.tbilisi}</span> თბილისში).</p>
    <button type="button" className={f.back} onClick={() => setSent(null)}>ახალი მოთხოვნა</button>
  </div>;
  return <form ref={form} className={f.form} onSubmit={submit}><Look b={b} /></form>;
}

export default function Booking() {
  const { form, field } = useReview();
  const soft = form === 'soft';
  return <section className={`${styles.section} ${f.booking}`} data-look={form} data-fields={soft ? field : undefined} data-names={soft ? FIELDS.find(v => v.value === field).names : undefined} id="booking" tabIndex={-1} aria-labelledby="booking-heading">
    <div className={f.heading}><h2 id="booking-heading">პირადი ბანკირი და კონსულტაცია</h2></div>
    <Form key={form} look={form} />
    {form !== 'picks' && <Emblem />}
  </section>;
}
