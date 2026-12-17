'use client';

// Five ideas for the და-ყა-ვი limit block (16 Dec 2026), after three white tiles did not work: three equal boxes shouted as
// loud as the buttons under them. Picked in DialKit (?limit=…); the ones not picked can go with promo-limit-ideas.module.css.
import { useEffect, useId, useRef, useState } from 'react';
import Button from '../../components/Button';
import { LIMIT_URL } from './promo-dayavi';
import s from './promo-limit-ideas.module.css';

const icon = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const Globe = () => <svg {...icon}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
const Phone = () => <svg {...icon}><rect x="6.5" y="2.5" width="11" height="19" rx="3" /><path d="M10.75 18h2.5" /></svg>;
const Pin = () => <svg {...icon}><path d="M12 21.5s7-6.1 7-11.5a7 7 0 0 0-14 0c0 5.4 7 11.5 7 11.5Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
const Chevron = () => <svg {...icon} width="16" height="16" strokeWidth="1.8" className={s.chevron}><path d="m9 6 6 6-6 6" /></svg>;

const out = { target: '_blank', rel: 'noopener' };
const WAYS = [
  { name: 'ვებ-გვერდი', at: 'ვებ-გვერდზე', Icon: Globe, link: { href: LIMIT_URL } },
  { name: 'mycredo', at: 'mycredo აპში', Icon: Phone, link: { href: 'https://onelink.to/mycredo', ...out } },
  { name: 'სერვისცენტრი', at: 'სერვისცენტრში', Icon: Pin, link: { href: 'https://credobank.ge/contact', ...out } },
];

const Head = () => <>
  <h3 id="sheet-limit">წინასწარ მოითხოვე და-ყა-ვის ლიმიტი</h3>
  <p>12{' '}000 ლარამდე, ნებისმიერი ტიპის შემოსავლით</p>
</>;

// Shift Nudge and Fable both: three short names to scan are a list, not cards. The window's own row, as for the addresses
// under it; the rows finish the heading's sentence.
export const LimitList = () => <section className={s.limit} aria-labelledby="sheet-limit">
  <h3 id="sheet-limit">მოითხოვე და-ყა-ვის ლიმიტი წინასწარ</h3>
  <p>12{'\u00a0'}000 ₾-მდე, ნებისმიერი ტიპის შემოსავლით</p>
  <ul className={s.list}>{WAYS.map(({ at, link }) => <li key={at}><a {...link}><span>{at}</span><Chevron /></a></li>)}</ul>
</section>;

// Fable: the sum is the one big thing, the three ways shrink to words beside it
export const LimitSum = () => <section className={`${s.limit} ${s.sum}`} aria-labelledby="sheet-limit">
  <div>
    <h3 id="sheet-limit">12{'\u00a0'}000{'\u00a0'}₾-მდე</h3>
    <p>და-ყა-ვის ლიმიტი წინასწარ, ნებისმიერი ტიპის შემოსავლით</p>
  </div>
  <ul>{WAYS.map(({ name, link }) => <li key={name}><a {...link}>{name}</a></li>)}</ul>
</section>;

// Mine: one box in three parts instead of three boxes
export const LimitOne = () => <section className={s.limit} aria-labelledby="sheet-limit">
  <Head />
  <ul className={s.one}>{WAYS.map(({ name, Icon, link }) => <li key={name}><a {...link}><Icon /><span>{name}</span></a></li>)}</ul>
</section>;

// Interface Craft: the button already asks for the limit, so it is the one that asks where. Here only what and how much.
export const LimitAsk = () => <section className={s.limit} aria-labelledby="sheet-limit"><Head /></section>;

// Mine: the mycredo app's own quick actions, a round gray button with its name under it
export const LimitRound = () => <section className={s.limit} aria-labelledby="sheet-limit">
  <Head />
  <ul className={s.round}>{WAYS.map(({ name, Icon, link }) => <li key={name}><a {...link}><i><Icon /></i><span>{name}</span></a></li>)}</ul>
</section>;

// The footer's limit button for LimitAsk: a small menu over it with the three ways
export function AskButton() {
  const [open, setOpen] = useState(false);
  const id = useId(), box = useRef(null), trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    // Caught before the window's own Escape and outside click, so only the menu closes
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); setOpen(false); trigger.current?.querySelector('button').focus(); } };
    const down = e => { if (!box.current?.contains(e.target)) setOpen(false); };
    window.addEventListener('keydown', key, true);
    window.addEventListener('pointerdown', down, true);
    return () => { window.removeEventListener('keydown', key, true); window.removeEventListener('pointerdown', down, true); };
  }, [open]);
  return <div ref={box} className={s.ask} onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
    <div ref={trigger}><Button variant="secondary" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>მოითხოვე ლიმიტი</Button></div>
    <ul id={id} className={s.menu} data-open={open || undefined} inert={!open}>
      {WAYS.map(({ name, Icon, link }) => <li key={name}><a {...link} onClick={() => setOpen(false)}><Icon /><span>{name}</span></a></li>)}
    </ul>
  </div>;
}
