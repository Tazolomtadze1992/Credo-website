'use client';

// One field for the day and the hour. It opens a calendar with the hours beside it (under it on a phone): the look of
// step 1 higher up the page (../steps/book-calendar.mjs), in the shell of the form's menus.
// The field is a real text input nobody types in, so "required", the red edge and the hover and typing looks are the same as in
// the other fields. First the day, then the hour, and it closes. Nothing is picked until you pick it: the hours wait for a day.
// `utc`: the zone the hours are in. Only the hours when the bankers work are there, so every answer is one they can keep.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Field from '../../../components/Field';
import { Caret } from '../../../components/icons';
import Menu from '../../../components/Menu';
import { BANKER_HOURS, TBILISI_UTC } from '../emigrants-data.mjs';
import c from './when.module.css';

const GAP = 6, MONTHS_AHEAD = 3;
const WEEK = [['ორ', 'ორშაბათი'], ['სა', 'სამშაბათი'], ['ოთ', 'ოთხშაბათი'], ['ხუ', 'ხუთშაბათი'], ['პა', 'პარასკევი'], ['შა', 'შაბათი'], ['კვ', 'კვირა']];
const MONTHS = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];

const date = (y, mo, d) => new Date(y, mo, d, 12); // noon: a clock change can't move it to another day
const plus = (d, n) => date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const col = d => (d.getDay() + 6) % 7; // the week starts on Monday
const same = (a, b) => a?.toDateString() === b?.toDateString();
const nth = d => d.getFullYear() * 12 + d.getMonth();
const firstOf = n => date(Math.floor(n / 12), n % 12, 1);
const length = n => date(Math.floor(n / 12), n % 12 + 1, 0).getDate();
const weeks = n => Math.ceil((col(firstOf(n)) + length(n)) / 7);
const inCase = word => word.replace(/ი$/, '') + 'ს'; // ხუთშაბათი → ხუთშაბათს, მარტი → მარტს
const name = d => WEEK[col(d)][1], month = d => MONTHS[d.getMonth()];
// The bankers' hours in another zone, 06 to 22 there, never at night. `later`: 1 where that is already the next day in Tbilisi.
export function hoursIn(utc) {
  const by = TBILISI_UTC - utc, works = h => (h + by + 48) % 24 >= BANKER_HOURS.from && (h + by + 48) % 24 < BANKER_HOURS.to;
  const hours = Array.from({ length: 17 }, (_, i) => 6 + i).filter(works);
  return { hours: hours.map(h => `${String(h).padStart(2, '0')}:00`), later: Math.floor((hours[0] + by) / 24) };
}
const worksOn = (d, later) => col(plus(d, later)) < 5;
export const fits = (day, time, utc) => { const { hours, later } = hoursIn(utc); return hours.includes(time) && worksOn(day, later); };
export function inTbilisi(day, time, utc) {
  const { later } = hoursIn(utc), hour = `${String((Number(time.slice(0, 2)) + TBILISI_UTC - utc + 48) % 24).padStart(2, '0')}:00`;
  return later ? `${onDay(plus(day, later))}, ${hour}` : hour;
}
export const onDay = d => `${inCase(name(d))}, ${d.getDate()} ${inCase(month(d))}`;

export default function When({ label, day, time, utc, error, wrong, onChange }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [keys, setKeys] = useState(false); // from the keyboard: no motion, and the focus goes into the calendar
  const [range, setRange] = useState(null); // first and last day, known when it first opens (the server's day may be another)
  const [draft, setDraft] = useState(null); // the day the keys stand on
  const [picked, setPicked] = useState(false); // that day was chosen, not only offered
  const [shown, setShown] = useState(0);
  const [turned, setTurned] = useState(0);
  const [place, setPlace] = useState({});
  const [here, setHere] = useState(TBILISI_UTC); // until the country is picked: the visitor's own zone
  const { hours, later } = hoursIn(utc ?? here);
  const box = useRef(null), field = useRef(null), panel = useRef(null), move = useRef(false);

  // From tomorrow, working days only. Which days the bankers work is a stand-in, as the hours are.
  const free = d => d >= range.first && d <= range.last && worksOn(d, later);

  function show(byKeys) {
    const now = new Date(), first = date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const zone = Math.max(-12, Math.min(14, Math.round(-now.getTimezoneOffset() / 60))), ahead = hoursIn(utc ?? zone).later;
    while (!worksOn(first, ahead)) first.setDate(first.getDate() + 1);
    const kept = day && day >= first && worksOn(day, ahead), start = kept ? day : first;
    setHere(zone);
    setRange({ first, last: date(first.getFullYear(), first.getMonth() + MONTHS_AHEAD, 0) });
    setDraft(start); setPicked(Boolean(kept)); setShown(nth(start)); setTurned(0); setKeys(byKeys); setOpen(true);
    move.current = byKeys;
  }
  function close(byKeys) {
    setKeys(byKeys); setOpen(false);
    if (byKeys) field.current.focus({ preventScroll: true });
  }
  // Where there is room: under the field or over it, and never past the edge of the screen. With too little of either, the page moves.
  useLayoutEffect(() => {
    if (!open) return;
    const at = field.current.getBoundingClientRect(), { offsetWidth: wide, offsetHeight: tall } = panel.current;
    const under = window.innerHeight - at.bottom - GAP - 12, over = at.top - GAP - 12;
    const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY; // what can still be scrolled
    const up = under < tall && (over >= tall || left < tall - under);
    const top = field.current.offsetTop;
    setPlace({ up, style: { left: Math.min(0, document.documentElement.clientWidth - 12 - at.left - wide), top: up ? top - GAP - tall : top + at.height + GAP } });
    const hidden = up ? Math.min(0, over - tall) : Math.max(0, tall - under);
    if (hidden) window.scrollBy({ top: hidden, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const out = e => { if (!box.current.contains(e.target)) setOpen(false); }, shut = () => setOpen(false);
    document.addEventListener('pointerdown', out);
    const wide = window.innerWidth, turn = () => { if (window.innerWidth !== wide) shut(); }; // a phone's address bar only changes the height
    window.addEventListener('resize', turn);
    return () => { document.removeEventListener('pointerdown', out); window.removeEventListener('resize', turn); };
  }, [open]);
  useEffect(() => {
    if (!open || !move.current) return;
    move.current = false;
    panel.current.querySelector('[data-day][tabindex="0"]')?.focus({ preventScroll: true });
  }, [open, draft]);

  const pickDay = d => { setDraft(d); setPicked(true); if (time) onChange(d, time); };
  const pickTime = (t, byKeys) => { onChange(draft, t); close(byKeys); };
  const turn = by => { setTurned(by); setShown(shown + by); };

  function onDays(e) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const page = { PageUp: -1, PageDown: 1 }[e.key];
    if (step) {
      // over the weekend to the next day that can be picked
      let d = plus(draft, step);
      while (d >= range.first && d <= range.last && !free(d)) d = plus(d, Math.sign(step));
      e.preventDefault();
      if (!free(d)) return;
      pickDay(d); setTurned(0); setShown(nth(d)); move.current = true;
    } else if (page) {
      e.preventDefault();
      let d = new Date(Math.max(range.first, Math.min(range.last, date(draft.getFullYear(), draft.getMonth() + page, 1))));
      const back = d >= range.last ? -1 : 1;
      while (!free(d)) d = plus(d, back);
      pickDay(d); setTurned(0); setShown(nth(d)); move.current = true;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flushSync(() => pickDay(draft)); // the hours can be reached only now
      panel.current.querySelector('[data-hour][tabindex="0"]').focus({ preventScroll: true });
    }
  }
  function onHours(e) {
    const across = getComputedStyle(e.currentTarget).gridTemplateColumns.split(' ').length;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -across, ArrowDown: across }[e.key];
    if (!step) return;
    e.preventDefault();
    const all = [...e.currentTarget.children];
    all[all.indexOf(document.activeElement) + step]?.focus({ preventScroll: true });
  }

  const value = day && time ? `${name(day)}, ${day.getDate()} ${month(day).slice(0, 3)}, ${time}` : '';
  const first = range && firstOf(shown);
  const rows = range && Math.max(...Array.from({ length: MONTHS_AHEAD }, (_, i) => weeks(nth(range.first) + i))); // the same height in every month
  const days = range && Array.from({ length: length(shown) }, (_, i) => plus(first, i));

  return <Field as="div" ref={box} label={label} labelId={id} error={error} wrong={wrong} onKeyDown={e => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } }}
    onBlur={e => { if (open && e.relatedTarget && !box.current.contains(e.relatedTarget)) setOpen(false); }}>{described => <>
    <input {...described} ref={field} className={c.field} name="when" required placeholder="აირჩიე დღე და საათი" value={value} onChange={() => {}} autoComplete="off" inputMode="none"
      role="combobox" aria-haspopup="dialog" aria-expanded={open} aria-controls={`${id}panel`} aria-labelledby={id}
      onMouseDown={e => { if (e.button !== 0) return; e.preventDefault(); field.current.focus({ preventScroll: true }); if (open) close(false); else show(false); }}
      onKeyDown={e => { if ([' ', 'Enter', 'ArrowDown', 'ArrowUp'].includes(e.key) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); if (open) { move.current = true; setDraft(new Date(draft)); } else show(true); } }} />
    {range && <Menu ref={panel} id={`${id}panel`} role="dialog" aria-labelledby={id} className={c.panel} style={place.style} open={open} up={place.up} keys={keys}
      onMouseDown={e => e.preventDefault()}>
      <div className={c.calendar}>
        <div className={c.head}>
          <p id={`${id}month`} aria-live="polite">{month(first)} {first.getFullYear()}</p>
          <button type="button" aria-label="წინა თვე" disabled={shown <= nth(range.first)} onClick={() => turn(-1)}><Caret back /></button>
          <button type="button" aria-label="შემდეგი თვე" disabled={shown >= nth(range.last)} onClick={() => turn(1)}><Caret /></button>
        </div>
        <div className={c.week} aria-hidden="true">{WEEK.map(([short]) => <span key={short}>{short}</span>)}</div>
        <div key={shown} className={c.days} role="group" aria-labelledby={`${id}month`} data-turned={turned || undefined} style={{ '--rows': rows, '--turned': turned }} onKeyDown={onDays}>
          {days.map((d, i) => <button key={i} type="button" data-day="" style={i ? undefined : { gridColumnStart: col(d) + 1 }} disabled={!free(d)} aria-pressed={picked && same(d, draft)}
            tabIndex={same(d, nth(draft) === shown ? draft : days.find(free)) ? 0 : -1} aria-label={`${name(d)}, ${d.getDate()} ${month(d)}`} onClick={e => { pickDay(d); if (e.detail === 0) move.current = true; }}>{d.getDate()}</button>)}
        </div>
      </div>
      <div className={c.hours} role="group" aria-label="საათი" onKeyDown={onHours}>
        {hours.map((t, i) => <button key={t} type="button" data-hour="" disabled={!picked} aria-pressed={t === time} tabIndex={t === time || (!hours.includes(time) && !i) ? 0 : -1} onClick={e => pickTime(t, e.detail === 0)}>{t}</button>)}
      </div>
    </Menu>}
  </>}</Field>;
}
