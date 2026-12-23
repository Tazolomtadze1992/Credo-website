'use client';

// The booking form's questions (Booking.jsx)
import Button from '../../../../components/Button';
import { useId, useState } from 'react';
import { RadioSwitch } from '../../../../components/Switch';
import Field, { FieldBox, FieldError } from './Field';
import Select from './Select';
import TickBox from './TickBox';
import { PRIVACY_URL, countries, topics } from './data.mjs';
import When, { fits, inTbilisi } from './When';
import f from './booking.module.css';

const same = list => list.map(x => [x, x]);
export const CHANNELS = [{ id: 'phone', label: 'ტელეფონი', by: 'ტელეფონით' }, { id: 'whatsapp', label: 'WhatsApp', by: 'WhatsApp-ზე' }, { id: 'telegram', label: 'Telegram', by: 'Telegram-ზე' }];
const OFFSETS = Array.from({ length: 27 }, (_, i) => i - 12);
const utcLabel = n => `UTC${n === 0 ? '' : n > 0 ? `+${n}` : `−${-n}`}`;

// The answers the form works with. The rest (name, number) stays in the fields themselves.
export function useBooking() {
  const [topic, setTopic] = useState('');
  const [countryId, setCountryId] = useState('');
  const [offset, setOffset] = useState(4);
  const [channel, setChannel] = useState('phone');
  const [day, setDay] = useState(null);
  const [from, setFrom] = useState('');
  const country = countries.find(c => c.id === countryId);
  const utc = country ? country.utc ?? offset : undefined;
  // Another country after the hour: if the bankers don't work then, the hour is asked again
  const lost = Boolean(country && from) && !fits(day, from, utc);
  return {
    topic, setTopic, countryId, setCountryId, offset, setOffset, channel, setChannel, day, from: lost ? '' : from, lost, country, utc,
    setWhen: (day, time) => { setDay(day); setFrom(time); },
    tbilisi: country && from && !lost ? inTbilisi(day, from, utc) : '',
  };
}

// A field for a set of radios
function Choice({ label, children }) {
  const id = useId();
  return <Field as="div" role="radiogroup" labelId={id} aria-labelledby={id} label={label}>{children}</Field>;
}
export const Name = () => <Field label="სახელი" error="ჩაწერე სახელი">{described => <input name="name" autoComplete="given-name" required placeholder=" " {...described} />}</Field>;
export const Surname = () => <Field label="გვარი" error="ჩაწერე გვარი">{described => <input name="surname" autoComplete="family-name" required placeholder=" " {...described} />}</Field>;
export const Country = ({ b }) => <Field label="ქვეყანა, სადაც ცხოვრობ" error="ქვეყანა ჯერ არ აგირჩევია">{described => <Select {...described} name="country" required value={b.countryId} onChange={b.setCountryId} placeholder="აირჩიე ქვეყანა" options={countries.map(c => [c.id, c.name])} />}
</Field>;
// The code appears with the country; a lone + looked like something was missing
export const Phone = ({ b }) => <Field label="ტელეფონი" error="ჩაწერე ტელეფონის ნომერი">{described => <FieldBox before={b.country?.dial}>
    <input {...described} name="phone" type="tel" autoComplete="tel-national" inputMode="tel" required placeholder=" " aria-label={b.country ? `ტელეფონი, ქვეყნის კოდი ${b.country.dial}` : undefined} /></FieldBox>}
</Field>;
export const Topic = ({ b }) => <Field label="საკითხი" error="საკითხი ჯერ არ აგირჩევია">{described => <Select {...described} name="topic" required value={b.topic} onChange={b.setTopic} placeholder="აირჩიე საკითხი" options={same(topics)} />}
</Field>;
export const Channel = ({ b }) => <Choice label="როგორ დაგიკავშირდეთ?">
  <RadioSwitch options={CHANNELS} name="channel" value={b.channel} onChange={b.setChannel} />
  <Extra b={b} />
</Choice>;
// Telegram finds you by a username, so it asks for one; WhatsApp and a call use the phone below. It opens right under the
// answers, so what you pressed stays where it is.
function Extra({ b }) {
  const id = useId(), open = b.channel === 'telegram';
  return <div className={f.extra} data-open={open || undefined}><div>
    <input name="telegram" autoComplete="off" placeholder="Telegram-ის მომხმარებელი" aria-label="Telegram-ის მომხმარებელი" aria-describedby={id} pattern="@?[A-Za-z0-9_]{5,32}" required disabled={!open} />
    <FieldError id={id}>მინიმუმ 5 ლათინური ასო ან ციფრი</FieldError>
  </div></div>;
}
export const Zone = ({ b }) => b.countryId === 'other' && <Select aria-label="შენი დროის სარტყელი" value={String(b.offset)} onChange={n => b.setOffset(Number(n))} options={OFFSETS.map(n => [String(n), utcLabel(n)])} />;
export const Time = ({ b }) => <When label="სასურველი დრო, შენი დროით" day={b.day} time={b.from} utc={b.utc} wrong={b.lost}
  error={b.lost ? 'ამ დროს ბანკირები არ მუშაობენ' : 'დრო ჯერ არ აგირჩევია'} onChange={b.setWhen} />;
export const Consent = () => <TickBox required error="განაცხადს შენი თანხმობა სჭირდება">ვადასტურებ, რომ მოწოდებული ინფორმაცია ზუსტია და ვეთანხმები კრედო ბანკის მიერ ჩემი <a href={PRIVACY_URL} target="_blank" rel="noreferrer">პერსონალური მონაცემების დამუშავებას</a>.</TickBox>;
export const Send = () => <Button type="submit" className={f.send}>დაჯავშნე ვიდეოზარი</Button>;
