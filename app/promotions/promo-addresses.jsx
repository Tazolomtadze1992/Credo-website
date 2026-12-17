'use client';

// The shop's addresses in an offer's and a partner's window. Ideas for what the folding row opens (16 Dec 2026), picked in
// DialKit (?where=…). In all of them a city is said once and a street leads to the map: the reason to look it up.
// Marketing's rule: grouped by city, folding and closed at first; hidden for online-only shops.
import { useState } from 'react';
import D from './promo-dayavi.json';
import { Row } from './promo-dayavi';
import x from './promo-modal.module.css';
import s from './promo-addresses.module.css';

export const PLACES = [
  { value: 'now', label: 'Now' },
  { value: 'fold', label: 'A · Tidy fold (Shift Nudge)' },
  { value: 'open', label: 'B · Always open (Interface Craft)' },
  { value: 'city', label: 'C · Pick a city (me)' },
];

const count = n => `${n} მაღაზია`;
const citiesOf = branches => [...new Set(branches.map(b => b.city))];
const mapUrl = (name, b) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${b.addr}, ${D.cities[b.city]}`)}`;
const Out = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8.500 7H17v8.500" /></svg>;

// City, street, map: the city only on its first street
function Streets({ p, branches, cities = true }) {
  const list = citiesOf(branches).flatMap(c => branches.filter(b => b.city === c));
  return <ul className={s.streets} data-cities={cities || undefined}>
    {list.map((b, n) => <li key={b.city + b.addr}><a href={mapUrl(p.name, b)} target="_blank" rel="noopener">
      {cities && <span className={s.city}>{list[n - 1]?.city !== b.city ? D.cities[b.city] : <span className={s.hidden}>{D.cities[b.city]}</span>}</span>}
      <span>{b.addr}</span><Out />
    </a></li>)}
  </ul>;
}

// Shift Nudge: the same fold, but a table inside instead of three headings. The cities leave the closed line as they open below.
const Fold = ({ p }) => <div className={`${x.rows} ${s.fold}`}>
  <Row label="მისამართები" summary={<>{count(p.branches.length)}<span className={s.names}> · {citiesOf(p.branches).map(c => D.cities[c]).join(', ')}</span></>}>
    <Streets p={p} branches={p.branches} />
  </Row>
</div>;

// Interface Craft: a few addresses are not worth a click. Four stand open; a longer list shows the rest when asked.
const FEW = 4;
function Open({ p }) {
  const [all, setAll] = useState(false);
  const list = citiesOf(p.branches).flatMap(c => p.branches.filter(b => b.city === c));
  const more = list.length - FEW;
  return <section className={s.open} aria-labelledby="sheet-addresses">
    <h3 id="sheet-addresses">მისამართები</h3>
    <Streets p={p} branches={all || more < 2 ? list : list.slice(0, FEW)} />
    {more > 1 && !all && <button type="button" className={s.more} onClick={() => setAll(true)}>კიდევ {more} მისამართი</button>}
  </section>;
}

// Mine: people look for their own city, so that is what they pick. The room for the longest city is kept, so nothing jumps.
function City({ p }) {
  const cities = citiesOf(p.branches);
  const [city, setCity] = useState(cities[0]);
  const of = c => p.branches.filter(b => b.city === c);
  const at = cities.includes(city) ? city : cities[0];
  return <section className={s.open} aria-labelledby="sheet-addresses" style={{ '--most': Math.max(...cities.map(c => of(c).length)) }}>
    <h3 id="sheet-addresses">მისამართები</h3>
    {cities.length > 1 && <div className={s.pills} role="group" aria-labelledby="sheet-addresses">
      {cities.map(c => <button key={c} type="button" aria-pressed={c === at} onClick={() => setCity(c)}>{D.cities[c]}</button>)}
    </div>}
    <Streets p={p} branches={of(at)} cities={cities.length < 2} />
  </section>;
}

const KINDS = { fold: Fold, open: Open, city: City };
export function Places({ kind, p }) {
  const Kind = KINDS[kind];
  return <Kind key={p.id} p={p} />;
}
