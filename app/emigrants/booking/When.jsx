'use client';

// One field for the day and the hour. It opens a calendar with the hours beside it (under it on a phone): the look of
// step 1 higher up the page (../steps/book-calendar.mjs), in the shell of the form's menus.
// The field is a real text input nobody types in, so "required", the red edge and the hover and typing looks are the same as in
// the other fields. Pick an hour and it closes; the first free day is already picked when it opens.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import m from '../../promotions/promo-sort.module.css';
import f from './booking.module.css';
import c from './when.module.css';

const GAP = 6, MONTHS_AHEAD = 3;
const HOURS = Array.from({ length: 12 }, (_, i) => `${String(9 + i).padStart(2, '0')}:00`);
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
export const onDay = d => `${inCase(name(d))}, ${d.getDate()} ${inCase(month(d))}`;

const Arrow = ({ back }) => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d={back ? 'm9.75 4-4 4 4 4' : 'm6.25 4 4 4-4 4'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export default function When({ label, day, time, onChange }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [keys, setKeys] = useState(false); // from the keyboard: no motion, and the focus goes into the calendar
  const [range, setRange] = useState(null); // first and last day, known when it first opens (the server's day may be another)
  const [draft, setDraft] = useState(null);
  const [shown, setShown] = useState(0);
  const [turned, setTurned] = useState(0);
  const [place, setPlace] = useState({});
  const box = useRef(null), field = useRef(null), panel = useRef(null), move = useRef(false);

  // From tomorrow, working days only. Which days the bankers work is a stand-in, as the hours are.
  const free = d => d >= range.first && d <= range.last && col(d) < 5;

  function show(byKeys) {
    const now = new Date(), first = date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    while (col(first) > 4) first.setDate(first.getDate() + 1);
    const start = day && day >= first ? day : first;
    setRange({ first, last: date(first.getFullYear(), first.getMonth() + MONTHS_AHEAD, 0) });
    setDraft(start); setShown(nth(start)); setTurned(0); setKeys(byKeys); setOpen(true);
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

  const pickDay = d => { setDraft(d); if (time) onChange(d, time); };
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
      while (!free(d)) d = plus(d, d >= range.last ? -1 : 1);
      pickDay(d); setTurned(0); setShown(nth(d)); move.current = true;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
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

  const value = day ? `${name(day)}, ${day.getDate()} ${month(day).slice(0, 3)}, ${time}` : '';
  const first = range && firstOf(shown);
  const rows = range && Math.max(...Array.from({ length: MONTHS_AHEAD }, (_, i) => weeks(nth(range.first) + i))); // the same height in every month
  const days = range && Array.from({ length: length(shown) }, (_, i) => plus(first, i));

  return <div ref={box} className={f.field} onKeyDown={e => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } }}
    onBlur={e => { if (open && e.relatedTarget && !box.current.contains(e.relatedTarget)) setOpen(false); }}>
    <span id={id}>{label}</span>
    <input ref={field} className={c.field} name="when" required placeholder="აირჩიე დღე და საათი" value={value} onChange={() => {}} autoComplete="off" inputMode="none"
      role="combobox" aria-haspopup="dialog" aria-expanded={open} aria-controls={`${id}panel`} aria-labelledby={id}
      onMouseDown={e => { if (e.button !== 0) return; e.preventDefault(); field.current.focus({ preventScroll: true }); if (open) close(false); else show(false); }}
      onKeyDown={e => { if ([' ', 'Enter', 'ArrowDown', 'ArrowUp'].includes(e.key) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); if (open) { move.current = true; setDraft(new Date(draft)); } else show(true); } }} />
    {range && <div ref={panel} id={`${id}panel`} role="dialog" aria-labelledby={id} className={`${m.panel} ${c.panel}`} style={place.style} data-open={open || undefined} data-up={place.up || undefined} data-keys={keys || undefined}
      onMouseDown={e => e.preventDefault()}>
      <div className={c.calendar}>
        <div className={c.head}>
          <p id={`${id}month`} aria-live="polite">{month(first)} {first.getFullYear()}</p>
          <button type="button" aria-label="წინა თვე" disabled={shown <= nth(range.first)} onClick={() => turn(-1)}><Arrow back /></button>
          <button type="button" aria-label="შემდეგი თვე" disabled={shown >= nth(range.last)} onClick={() => turn(1)}><Arrow /></button>
        </div>
        <div className={c.week} aria-hidden="true">{WEEK.map(([short]) => <span key={short}>{short}</span>)}</div>
        <div key={shown} className={c.days} role="group" aria-labelledby={`${id}month`} data-turned={turned || undefined} style={{ '--rows': rows, '--turned': turned }} onKeyDown={onDays}>
          {days.map((d, i) => <button key={i} type="button" data-day="" style={i ? undefined : { gridColumnStart: col(d) + 1 }} disabled={!free(d)} aria-pressed={same(d, draft)}
            tabIndex={same(d, nth(draft) === shown ? draft : days.find(free)) ? 0 : -1} aria-label={`${name(d)}, ${d.getDate()} ${month(d)}`} onClick={e => { pickDay(d); if (e.detail === 0) move.current = true; }}>{d.getDate()}</button>)}
        </div>
      </div>
      <div className={c.hours} role="group" aria-label="საათი" onKeyDown={onHours}>
        {HOURS.map((t, i) => <button key={t} type="button" data-hour="" aria-pressed={t === time} tabIndex={t === time || (!time && !i) ? 0 : -1} onClick={e => pickTime(t, e.detail === 0)}>{t}</button>)}
      </div>
    </div>}
  </div>;
}
