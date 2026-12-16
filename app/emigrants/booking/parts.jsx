'use client';

// The booking form's questions, shared by its designs (Booking.jsx)
import { useId, useState } from 'react';
import Button from '../../../components/Button';
import { TBILISI_UTC, countries, topics } from '../emigrants-data.mjs';
import { useReview } from '../grid/review';
import t from '../grid/swiss-tabs.module.css';
import Select from './Select';
import When from './When';
import f from './booking.module.css';

const same = list => list.map(x => [x, x]);
export const CHANNELS = [{ id: 'phone', label: 'ზარი', by: 'ზარით' }, { id: 'whatsapp', label: 'WhatsApp', by: 'WhatsApp-ზე' }, { id: 'telegram', label: 'Telegram', by: 'Telegram-ზე' }];
// The earlier form (?form=picks) asks for one of four windows
const WINDOWS = [['09:00', '12:00'], ['12:00', '15:00'], ['15:00', '18:00'], ['18:00', '21:00']];
const OFFSETS = Array.from({ length: 27 }, (_, i) => i - 12);
const utcLabel = n => `UTC${n === 0 ? '' : n > 0 ? `+${n}` : `−${-n}`}`;
const shift = (time, by) => `${String((Number(time.slice(0, 2)) + by + 48) % 24).padStart(2, '0')}:00`;

// The answers the form works with. The rest (name, number) stays in the fields themselves.
export function useBooking() {
  const [topic, setTopic] = useState('');
  const [countryId, setCountryId] = useState('');
  const [offset, setOffset] = useState(2);
  const [channel, setChannel] = useState('phone');
  const [day, setDay] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const country = countries.find(c => c.id === countryId);
  const by = TBILISI_UTC - (country?.utc ?? offset);
  const start = Number(shift(from, by).slice(0, 2));
  return {
    topic, setTopic, countryId, setCountryId, offset, setOffset, channel, setChannel, day, from, to, country,
    window: ([a, z]) => { setFrom(a); setTo(z); },
    setWhen: (day, time) => { setDay(day); setFrom(time); },
    tbilisi: from && (to ? `${shift(from, by)}–${shift(to, by)}` : shift(from, by)),
    // Banker hours in Tbilisi are a stand-in, 10 to 18
    afterHours: Boolean(country && from) && (start < 10 || start >= 18),
  };
}

// With the name and the answer on one line there is room for a short name only
const useName = (label, short) => { const { form, field } = useReview(); return short && form === 'soft' && field === 'line' ? short : label; };
const Field = ({ label, short, className = '', children }) => <label className={`${f.field} ${className}`}><span>{useName(label, short)}</span>{children}</label>;
// The same for a set of radios
function Choice({ label, children }) {
  const id = useId();
  return <div className={f.field} role="radiogroup" aria-labelledby={id}><span id={id}>{label}</span>{children}</div>;
}
export const Name = () => <Field label="სახელი"><input name="name" autoComplete="given-name" required placeholder=" " /></Field>;
export const Surname = () => <Field label="გვარი"><input name="surname" autoComplete="family-name" required placeholder=" " /></Field>;
export const Country = ({ b }) => <Field label="ქვეყანა, სადაც ცხოვრობ" short="ქვეყანა">
  <Select name="country" required value={b.countryId} onChange={b.setCountryId} placeholder="აირჩიე ქვეყანა" options={countries.map(c => [c.id, c.name])} />
</Field>;
// The code appears with the country; a lone + looked like something was missing
export const Phone = ({ b }) => <Field label="ტელეფონი">
  <span className={f.phone}>{b.country && <span aria-hidden="true">{b.country.dial}</span>}
    <input name="phone" type="tel" autoComplete="tel-national" inputMode="tel" required placeholder=" " aria-label={b.country ? `ტელეფონი, ქვეყნის კოდი ${b.country.dial}` : undefined} /></span>
</Field>;
export const Topic = ({ b }) => <Field label="კონსულტაციის საკითხი" short="საკითხი">
  <Select name="topic" required value={b.topic} onChange={b.setTopic} placeholder="აირჩიე საკითხი" options={same(topics)} />
</Field>;
// The same question with every answer in view
export const Topics = () => <Choice label="რა საკითხზე გსურს კონსულტაცია?">
  <div className={f.picks}>{topics.map(t => <label key={t}><input type="radio" name="topic" value={t} required /><span>{t}</span></label>)}</div>
</Choice>;
// The switch above the page's grids (../grid/SwissTabs.jsx, same styles), as radios
export const Channel = ({ b }) => <Choice label="როგორ დაგიკავშირდეთ?">
  <div className={`${t.rail} ${f.track}`} data-design="pills" style={{ '--n': CHANNELS.length, '--i': CHANNELS.findIndex(c => c.id === b.channel) }}><i className={t.thumb} aria-hidden="true" /><Channels b={b} look={t.tab} /></div>
  <Extra b={b} />
</Choice>;
export const ChannelPicks = ({ b }) => <Choice label="როგორ დაგიკავშირდეთ?"><div className={f.picks}><Channels b={b} /></div><Extra b={b} /></Choice>;
const Channels = ({ b, look }) => CHANNELS.map(c => <label key={c.id} className={look}><input type="radio" name="channel" value={c.id} checked={b.channel === c.id} onChange={() => b.setChannel(c.id)} /><span>{c.label}</span></label>);
// Only what the picked channel needs. It opens right under it, so what you pressed stays where it is.
const EXTRA = {
  whatsapp: { type: 'tel', inputMode: 'tel', autoComplete: 'off', placeholder: 'WhatsApp-ის ნომერი, თუ სხვაა' },
  telegram: { autoComplete: 'off', placeholder: 'Telegram-ის მომხმარებელი', pattern: '@?[A-Za-z0-9_]{5,32}', title: '5–32 ლათინური ასო, ციფრი ან _', required: true },
};
function Extra({ b }) {
  const open = b.channel !== 'phone';
  // keeps its words while it closes
  const [last, setLast] = useState('whatsapp');
  if (open && last !== b.channel) setLast(b.channel);
  return <div className={f.extra} data-open={open || undefined}><div><input key={last} name={last} aria-label={EXTRA[last].placeholder} disabled={!open} {...EXTRA[last]} /></div></div>;
}
export const Late = ({ b }) => <p className={f.late} role="status">{b.afterHours && `თბილისში ეს ${b.tbilisi}-ია. ბანკირი უახლოეს სამუშაო დროს დაგიკავშირდება.`}</p>;
export const Zone = ({ b }) => b.countryId === 'other' && <Select aria-label="შენი დროის სარტყელი" value={String(b.offset)} onChange={n => b.setOffset(Number(n))} options={OFFSETS.map(n => [String(n), utcLabel(n)])} />;
export const Time = ({ b }) => <When label={useName('სასურველი დრო, შენი დროით', 'შენი დრო')} day={b.day} time={b.from} onChange={b.setWhen} />;
export const TimePicks = ({ b }) => <Choice label="სასურველი დრო, შენი დროით">
  <div className={f.picks}>{WINDOWS.map(w => <label key={w[0]}><input type="radio" name="time" value={w.join('–')} required checked={b.from === w[0]} onChange={() => b.window(w)} /><span>{w.join('–')}</span></label>)}</div>
  <Zone b={b} />
  <Late b={b} />
</Choice>;
export const Consent = () => <label className={f.consent}><input type="checkbox" required /><span>ვადასტურებ, რომ მოწოდებული ინფორმაცია ზუსტია და ვეთანხმები კრედო ბანკის მიერ ჩემი პერსონალური მონაცემების დამუშავებას.</span></label>;
export const Send = () => <Button type="submit" className={f.send}>მოითხოვე კონსულტაცია</Button>;
