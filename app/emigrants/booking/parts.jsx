'use client';

// The booking form's questions (Booking.jsx)
import { useId, useState } from 'react';
import Button from '../../../components/Button';
import Field, { FieldBox } from '../../../components/Field';
import Select from '../../../components/Select';
import { RadioSwitch } from '../../../components/Switch';
import TickBox from '../../../components/TickBox';
import { TBILISI_UTC, countries, topics } from '../emigrants-data.mjs';
import When from './When';
import f from './booking.module.css';

const same = list => list.map(x => [x, x]);
export const CHANNELS = [{ id: 'phone', label: 'ზარი', by: 'ზარით' }, { id: 'whatsapp', label: 'WhatsApp', by: 'WhatsApp-ზე' }, { id: 'telegram', label: 'Telegram', by: 'Telegram-ზე' }];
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
  const country = countries.find(c => c.id === countryId);
  const by = TBILISI_UTC - (country?.utc ?? offset);
  const start = Number(shift(from, by).slice(0, 2));
  return {
    topic, setTopic, countryId, setCountryId, offset, setOffset, channel, setChannel, day, from, country,
    setWhen: (day, time) => { setDay(day); setFrom(time); },
    tbilisi: from && shift(from, by),
    // Banker hours in Tbilisi are a stand-in, 10 to 18
    afterHours: Boolean(country && from) && (start < 10 || start >= 18),
  };
}

// A field for a set of radios
function Choice({ label, children }) {
  const id = useId();
  return <Field as="div" role="radiogroup" labelId={id} aria-labelledby={id} label={label}>{children}</Field>;
}
export const Name = () => <Field label="სახელი"><input name="name" autoComplete="given-name" required placeholder=" " /></Field>;
export const Surname = () => <Field label="გვარი"><input name="surname" autoComplete="family-name" required placeholder=" " /></Field>;
export const Country = ({ b }) => <Field label="ქვეყანა, სადაც ცხოვრობ">
  <Select name="country" required value={b.countryId} onChange={b.setCountryId} placeholder="აირჩიე ქვეყანა" options={countries.map(c => [c.id, c.name])} />
</Field>;
// The code appears with the country; a lone + looked like something was missing
export const Phone = ({ b }) => <Field label="ტელეფონი">
  <FieldBox before={b.country?.dial}>
    <input name="phone" type="tel" autoComplete="tel-national" inputMode="tel" required placeholder=" " aria-label={b.country ? `ტელეფონი, ქვეყნის კოდი ${b.country.dial}` : undefined} /></FieldBox>
</Field>;
export const Topic = ({ b }) => <Field label="კონსულტაციის საკითხი">
  <Select name="topic" required value={b.topic} onChange={b.setTopic} placeholder="აირჩიე საკითხი" options={same(topics)} />
</Field>;
export const Channel = ({ b }) => <Choice label="როგორ დაგიკავშირდეთ?">
  <RadioSwitch options={CHANNELS} name="channel" value={b.channel} onChange={b.setChannel} />
  <Extra b={b} />
</Choice>;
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
export const Time = ({ b }) => <When label="სასურველი დრო, შენი დროით" day={b.day} time={b.from} onChange={b.setWhen} />;
export const Consent = () => <TickBox required>ვადასტურებ, რომ მოწოდებული ინფორმაცია ზუსტია და ვეთანხმები კრედო ბანკის მიერ ჩემი პერსონალური მონაცემების დამუშავებას.</TickBox>;
export const Send = () => <Button type="submit" className={f.send}>მოითხოვე კონსულტაცია</Button>;
