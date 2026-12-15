'use client';

// The pictures in the loans-and-deposits cards: photos, and calm objects made of Credo's own things (the app, the bank
// card, the emblem, the dot texture). Each plays at most once, when its card starts; after that only a press moves it.
// The finished picture is what the server sends and what reduced motion shows.
import { AnimatePresence, animate, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { CardArt } from '../../../components/DesignArt';
import { ArtStage } from '../../../components/LoanCardArtwork';
import { TERM, ka, termInterest } from './bento-data.mjs';
import { DotLari, DotSum } from './DotMoney';
import b from './bento.module.css';

const END = Math.round(TERM.amount + termInterest(12));
const EASE = [.19, 1, .22, 1];
const still = () => window.matchMedia('(prefers-reduced-motion:reduce)').matches;

// Stand-ins from Unsplash until the bank sends its own. What replaces them keeps the idea: a bright home you would
// want to live in, and a happy person in a city abroad. Cool daylight, faces clear, no printed text.
const photo = (id, crop = '') => `https://images.unsplash.com/photo-${id}?w=1400&q=75&auto=format&fit=crop${crop}`;
const PHOTOS = {
  mortgage: photo('1666585958641-4f70887372a1', '&h=900&crop=focalpoint&fp-x=.36&fp-y=.36&fp-z=1.28'),
  consumer: photo('1579479943201-e79a63bd36df'),
};

export function Photo({ id }) {
  return <img className={b.photo} data-photo={id} src={PHOTOS[id]} alt="" loading="lazy" decoding="async" />;
}

const Tick = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>;
const Arrow = () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9h12M10.5 4.5 15 9l-4.5 4.5" /></svg>;
const Emblem = () => <span className={b.emblem} aria-hidden="true"><img src="/assets/savings/credo-emblem-v5.svg" alt="" /></span>;

// ── Shared parts ────────────────────────────────────────────────────────────────────────────────────────────────

// A sum that climbs once from one value to another.
function Climb({ from, to, play, delay = 0, duration = 1.2 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!play || still()) return;
    el.textContent = ka(from);
    const run = animate(from, to, { delay, duration, ease: [.3, 0, .2, 1], onUpdate: v => { el.textContent = ka(Math.round(v)); } });
    return () => { run.stop(); el.textContent = ka(to); };
  }, [from, to, play, delay, duration]);
  return <span ref={ref}>{ka(to)}</span>;
}

// A sum whose changed digits slide in; the others stay where they are.
function Digits({ value }) {
  const text = `${ka(value)} ₾`;
  return <output aria-live="polite"><span className={b.hidden}>{text}</span><span className={b.digits} aria-hidden="true">{[...text].map((ch, i) => <i key={`${text.length - i}${ch}`}>{ch === ' ' ? ' ' : ch}</i>)}</span></output>;
}

// How many of the last four months have passed: 4 when nothing moves, otherwise 0 → 4 once `play` is on.
// The server sends the finished list; a picture added later, by the dock, starts empty.
const MONTH = 480, PAST = 4;
let hydrated = false;
export const markHydrated = () => { hydrated = true; };
function usePassing(play) {
  const [passed, setPassed] = useState(() => hydrated && !still() ? 0 : PAST);
  useEffect(() => {
    if (still()) return;
    if (!play) { const t = setTimeout(() => setPassed(0)); return () => clearTimeout(t); }
    const timers = Array.from({ length: PAST }, (_, i) => setTimeout(() => setPassed(i + 1), 350 + i * MONTH));
    return () => timers.forEach(clearTimeout);
  }, [play]);
  return passed;
}

const STEP = 50, START = 1250;
const add = s => s >= 9950 ? START : s + STEP;
const Plus = ({ onClick, press }) => <button type="button" className={b.plus} data-press={press || undefined} onClick={onClick} aria-label={`დაამატე ${STEP} ლარი`}>+{STEP} ₾</button>;

// ── Term deposit ────────────────────────────────────────────────────────────────────────────────────────────────

// C as chosen: the day it ends, as the app tells you. The screen is the real Mycredo home.
export function PhoneNote() {
  return <div className={b.scene}>
    <div className={b.phone} aria-hidden="true"><img src="/assets/mycredo/app-banner/mycredo-home.webp" width="1170" height="2532" alt="" loading="lazy" /></div>
    <div className={b.note}><Emblem /><p><b>12 თვე გავიდა</b><span>შენი {ka(TERM.amount)} ₾</span> გახდა <span>{ka(END)} ₾</span></p></div>
  </div>;
}

// The same message with the money first: it drops onto the phone, and the sum climbs to what the deposit became.
// `year`: it lands after the last month has passed. `lock`: a quiet lock screen instead of the app's home.
export function PhonePush({ id, play }) {
  const wait = id === 'year' ? 2.2 : .25;
  return <div className={b.scene}>
    <div className={b.phone} aria-hidden="true">{id === 'lock'
      ? <div className={b.lock}><span /><time>9:41</time></div>
      : <img src="/assets/mycredo/app-banner/mycredo-home.webp" width="1170" height="2532" alt="" loading="lazy" />}</div>
    <div className={b.push} data-on={play || undefined} style={{ '--wait': `${wait}s` }}><Emblem />
      <p>12 თვე გავიდა<b><i>{ka(TERM.amount)}</i><Arrow /><span><Climb from={TERM.amount} to={END} play={play} delay={wait + .45} /> ₾</span></b></p>
    </div>
  </div>;
}

// Up close: the sum itself, on the app's own blue. Twelve months fill up as it climbs.
export function TermHero({ play }) {
  return <div className={b.hero} data-on={play || undefined}>
    <b><Climb from={TERM.amount} to={END} play={play} delay={.35} duration={1.8} /> ₾</b>
    <ol aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <li key={i} style={{ '--i': i }} />)}</ol>
    <p><span>{ka(TERM.amount)} ₾</span><span>12 თვე</span></p>
  </div>;
}

// In dots: ten thousand rearranges into what it became. The coral dots are the interest: one in eleven, as in the sum.
export function DotTerm({ play }) {
  return <div className={b.dotterm}>
    <DotSum className={b.dots} from={`${ka(TERM.amount)} ₾`} to={`${ka(END)} ₾`} share={termInterest(12) / END} play={play} />
    <p>{ka(TERM.amount)} ₾, 12 თვის შემდეგ</p>
    <span className={b.hidden}>{ka(END)} ₾</span>
  </div>;
}

// ── Credit history ──────────────────────────────────────────────────────────────────────────────────────────────

const MONTHS = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];

// C as chosen.
export function Months() {
  return <div className={b.months}><p>გადახდილი თვეები</p><ul>{MONTHS.slice(8).map((m, i) => <li key={m} style={{ '--i': i }}>{m}<span><Tick /></span></li>)}</ul></div>;
}

// Paid months, and the next one waiting. Press it: it is ticked, the list moves up, and the month after it comes.
// `before` months are paid, then the one to press, then `after` more.
function MonthList({ className, before, after = 0, passed = PAST }) {
  const [next, setNext] = useState(12);
  const [paying, setPaying] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const pay = () => {
    if (paying) return;
    setPaying(true);
    timer.current = setTimeout(() => { setNext(n => n + 1); setPaying(false); }, 420);
  };
  return <ul className={className}>
    <AnimatePresence initial={false} mode="popLayout">
      {Array.from({ length: before + 1 + after }, (_, i) => next - before + i).map(m => {
        const name = MONTHS[m % 12], due = m === next, paid = m < next ? next > 12 || m - (12 - PAST) < passed : due && paying;
        return <motion.li key={m} layout="position" data-paid={paid || undefined} data-due={due || undefined} data-later={m > next || undefined}
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: .5, ease: EASE }}>
          {due ? <button type="button" onClick={pay} aria-label={`გადაიხადე: ${name}`}>{name}<span><Tick /></span></button> : <>{name}<span><Tick /></span></>}
        </motion.li>;
      })}
    </AnimatePresence>
  </ul>;
}

export function NextMonth({ play }) {
  const passed = usePassing(play);
  return <MonthList className={`${b.paid} ${b.sheet}`} before={4} passed={passed} />;
}

// Up close: no sheet, larger months running off both edges.
export function MonthWheel({ play }) {
  const passed = usePassing(play);
  return <div className={b.wheel}><MonthList className={b.paid} before={3} after={2} passed={passed} /></div>;
}

// ── Growing deposit ─────────────────────────────────────────────────────────────────────────────────────────────

// C as chosen: what is on it, and a button that really adds.
export function Balance() {
  const [sum, setSum] = useState(START);
  return <div className={b.tile}><p>დაგროვილი</p><Digits value={sum} /><Plus onClick={() => setSum(add)} /></div>;
}

// One top-up each month as the year passes, then the button is yours.
export function YearBalance({ play }) {
  const passed = usePassing(play);
  const [mine, setMine] = useState(0);
  const [press, setPress] = useState(false);
  useEffect(() => {
    if (!play || !passed || still()) return;
    const down = setTimeout(() => setPress(true)), up = setTimeout(() => setPress(false), 170);
    return () => { clearTimeout(down); clearTimeout(up); setPress(false); };
  }, [passed, play]);
  return <div className={b.tile}><Digits value={START - (PAST - passed) * STEP + mine} /><Plus press={press} onClick={() => setMine(m => m >= 8000 ? 0 : m + STEP)} /></div>;
}

// Up close: the sum straight on the card.
export function BigSum() {
  const [sum, setSum] = useState(START);
  return <div className={b.big}><Digits value={sum} /><Plus onClick={() => setSum(add)} /></div>;
}

// In dots: every top-up throws a handful of dots into the lari.
export function LariJar({ play }) {
  const [added, setAdded] = useState(0);
  return <div className={b.jar}><DotLari className={b.dots} added={added} play={play} /><Plus onClick={() => setAdded(n => n + 1)} /></div>;
}

// ── Consumer loan ───────────────────────────────────────────────────────────────────────────────────────────────

// The money arriving on your Credo card.
export function BankCard({ play }) {
  return <div className={b.wallet} data-on={play || undefined}>
    <div className={b.bankcard} aria-hidden="true"><ArtStage width={387} height={244}><CardArt /></ArtStage></div>
    <b>+5 000 ₾</b>
  </div>;
}
