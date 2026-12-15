'use client';

import { useEffect, useRef, useState } from 'react';
import { TBILISI_UTC, countries, topics } from './emigrants-data.mjs';
import styles from './emigrants.module.css';

// Personal banker and consultation (spec #13). The person picks a channel and a time in their own time zone; the
// form shows the same window in Tbilisi time. Prototype only: validates in the browser and confirms; nothing is sent.
const hours = Array.from({ length: 14 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`);
const CHANNELS = [
  { id: 'phone', label: 'ზარი' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'telegram', label: 'Telegram' },
];
const OFFSETS = Array.from({ length: 27 }, (_, i) => i - 12);
const utcLabel = n => `UTC${n === 0 ? '' : n > 0 ? `+${n}` : `−${-n}`}`;
const shift = (time, by) => { const h = (Number(time.slice(0, 2)) + by + 48) % 24; return `${String(h).padStart(2, '0')}:00`; };

export default function BookingForm() {
  const [sent, setSent] = useState(null);
  const [countryId, setCountryId] = useState('');
  const [offset, setOffset] = useState(2);
  const [channel, setChannel] = useState('phone');
  const [from, setFrom] = useState('10:00');
  const [to, setTo] = useState('13:00');
  // The WhatsApp contact beside the form picks that channel here (sections/Contact.jsx).
  const first = useRef(null);
  useEffect(() => {
    const pick = e => { setSent(null); setChannel(e.detail); requestAnimationFrame(() => first.current?.focus()); };
    window.addEventListener('emigrants:channel', pick);
    return () => window.removeEventListener('emigrants:channel', pick);
  }, []);
  const country = countries.find(c => c.id === countryId);
  const utc = country?.utc ?? offset;
  const zone = country?.city ? `${country.city}, ${utcLabel(utc)}` : utcLabel(utc);
  const tbilisi = `${shift(from, TBILISI_UTC - utc)}–${shift(to, TBILISI_UTC - utc)}`;
  // Banker hours in Tbilisi (stand-in, as on the contact cards): a window that starts outside them gets a note.
  const start = Number(shift(from, TBILISI_UTC - utc).slice(0, 2));
  const afterHours = start < 10 || start >= 18;

  if (sent) return <div className={styles.formCard} role="status">
    <div className={styles.sent}>
      <span className={styles.sentIcon} aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4 10-10" /></svg></span>
      <h3>მოთხოვნა მიღებულია</h3>
      <p>ბანკირი დაგიკავშირდება {sent.channel}, {sent.window} შენი დროით ({sent.tbilisi} თბილისში).</p>
      <button type="button" className={styles.textLink} onClick={() => setSent(null)}>ახალი მოთხოვნა</button>
    </div>
  </div>;

  function submit(event) {
    event.preventDefault();
    const by = { phone: 'ზარით', whatsapp: 'WhatsApp-ზე', telegram: 'Telegram-ზე' }[channel];
    setSent({ channel: by, window: `${from}–${to}`, tbilisi });
  }

  return <form className={styles.formCard} onSubmit={submit}>
    <div className={styles.formGrid}>
      <label className={styles.field}><span>სახელი</span><input ref={first} name="name" autoComplete="given-name" required /></label>
      <label className={styles.field}><span>გვარი</span><input name="surname" autoComplete="family-name" required /></label>
      <label className={styles.field}><span>ქვეყანა, სადაც ცხოვრობ</span>
        <select name="country" required value={countryId} onChange={e => setCountryId(e.target.value)}>
          <option value="" disabled>აირჩიე ქვეყანა</option>
          {countries.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className={styles.field}><span>ტელეფონი, ქვეყნის კოდით</span>
        <span className={styles.phone}>
          <span className={styles.dial} aria-hidden="true">{country?.dial && country.dial !== '+' ? country.dial : '+'}</span>
          <input name="phone" type="tel" autoComplete="tel-national" inputMode="tel" placeholder="ნომერი" required aria-describedby="booking-dial" />
        </span>
        <span id="booking-dial" className={styles.srOnly}>ქვეყნის კოდი: {country?.dial ?? 'აირჩიე ქვეყანა'}</span>
      </label>
      <label className={`${styles.field} ${styles.wide}`}><span>რა საკითხზე გსურს კონსულტაცია?</span>
        <select name="topic" required defaultValue=""><option value="" disabled>აირჩიე საკითხი</option>{topics.map(topic => <option key={topic}>{topic}</option>)}</select>
      </label>

      <fieldset className={`${styles.field} ${styles.wide} ${styles.channels}`}>
        <legend>როგორ დაგიკავშირდეთ?</legend>
        <div className={styles.chips}>
          {CHANNELS.map(c => <label key={c.id} className={styles.chip}>
            <input type="radio" name="channel" value={c.id} checked={channel === c.id} onChange={() => setChannel(c.id)} />
            <span>{c.label}</span>
          </label>)}
        </div>
      </fieldset>
      {channel === 'whatsapp' && <label className={`${styles.field} ${styles.wide}`}><span>WhatsApp-ის ნომერი</span>
        <input name="whatsapp" type="tel" inputMode="tel" autoComplete="off" placeholder="თუ ტელეფონის ნომრისგან განსხვავდება" />
      </label>}
      {channel === 'telegram' && <label className={`${styles.field} ${styles.wide}`}><span>Telegram-ის მომხმარებელი</span>
        <input name="telegram" autoComplete="off" placeholder="@username" pattern="@?[A-Za-z0-9_]{5,32}" title="5–32 ლათინური ასო, ციფრი ან _" required />
      </label>}

      <div className={`${styles.field} ${styles.wide}`}>
        <span id="booking-time">სასურველი დრო — შენი დროით{country?.city || countryId === 'other' ? ` (${zone})` : ''}</span>
        <div className={styles.timeRow}>
          {countryId === 'other' && <select aria-label="შენი დროის სარტყელი" value={offset} onChange={e => setOffset(Number(e.target.value))}>{OFFSETS.map(n => <option key={n} value={n}>{utcLabel(n)}</option>)}</select>}
          <div className={styles.timeRange} role="group" aria-labelledby="booking-time">
            <select aria-label="საათიდან" value={from} onChange={e => { setFrom(e.target.value); if (e.target.value >= to) setTo(hours[Math.min(hours.indexOf(e.target.value) + 1, hours.length - 1)]); }}>{hours.slice(0, -1).map(hour => <option key={hour}>{hour}</option>)}</select>
            <span aria-hidden="true">–</span>
            <select aria-label="საათამდე" value={to} onChange={e => setTo(e.target.value)}>{hours.filter(hour => hour > from).map(hour => <option key={hour}>{hour}</option>)}</select>
          </div>
        </div>
        <small className={styles.hint} aria-live="polite">{countryId ? `თბილისში ეს იქნება ${tbilisi}${afterHours ? ' — სამუშაო საათების მიღმაა, ბანკირი უახლოეს სამუშაო დროს დაგიკავშირდება.' : ''}` : 'აირჩიე ქვეყანა და თბილისის დროს თავად გადავიყვანთ.'}</small>
      </div>
    </div>
    <label className={styles.consent}><input type="checkbox" required /><span>ვადასტურებ, რომ მოწოდებული ინფორმაცია ზუსტია და ვეთანხმები კრედო ბანკის მიერ ჩემი პერსონალური მონაცემების დამუშავებას.</span></label>
    <button type="submit" className={`action ${styles.submit}`}>მოითხოვე კონსულტაცია</button>
  </form>;
}
