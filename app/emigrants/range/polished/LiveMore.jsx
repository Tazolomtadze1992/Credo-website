'use client';

// Three more takes on look 6 (Live.jsx, 23 Dec 2026), the same two cards over closed rows:
//   6A Month by month  48 payments as 48 squares and a year of interest as 12 bars. The month under the mouse is the month you read.
//   6B Down and up     no white panel: what is owed goes down, what is earned goes up, in two rows of bars that mirror each other. Blue is what is left to pay and what is earned
//   6C In the app      the loan arrives as a message over Credo's card, and a growing deposit gets its interest
// A chart that follows the mouse changes its numbers at once (`still`); a card that plays by itself rolls them.
import { CheckFilled } from '../../../../components/icons';
import Roll, { Fade } from '../../calculators/polished/Roll';
import { ka } from '../../sections/loans-data.mjs';
import BlueCard from '../BlueCard';
import { AMOUNT, Card, depositsGroup, earned, loan, LoanRate, loansGroup, percent, TwoAndRows, useOn, useRead, yearly } from './live-parts';
import s from './live.module.css';
import t from './live-more.module.css';

const list = n => Array.from({ length: n }, (_, i) => i);

// ── 6A ──
function Squares() {
  const [on, bind] = useOn(), [at, read] = useRead(12, 4), paid = at ?? (on ? 24 : 12), still = at !== null;
  return <Card group={loansGroup} on={on} bind={bind}><span className={s.panel} aria-hidden="true">
    <span className={s.head}><span className={s.big}>{loan.payment}<small>₾</small><span className={t.per}>თვეში</span></span><span className={`${s.when} ${t.count}`}><Fade text={`${paid} / ${loan.months}`} still={still} /></span></span>
    <LoanRate amount />
    <span className={t.squares} data-read={still || undefined} {...read}>{list(48).map(i => <i key={i} data-full={i < paid || undefined} style={{ '--i': Math.max(0, i - 12) }} />)}</span>
  </span></Card>;
}

function Year() {
  const [on, bind] = useOn(), [at, read] = useRead(12), months = at ?? (on ? 12 : 8), still = at !== null;
  return <Card group={depositsGroup} on={on} bind={bind}><span className={s.panel} aria-hidden="true">
    <span className={s.head}><span className={`${s.big} ${s.up}`}><Roll value={`+${ka(earned(months, 12))}`} symbol="₾" still={still} /></span><span className={`${s.when} ${t.count}`}><Fade text={`${months} / 12 თვე`} still={still} /></span></span>
    <span className={s.label}>{ka(AMOUNT)} ₾, წლიური {percent(yearly('term', 12))}</span>
    <span className={`${s.bars} ${t.year}`} data-read={still || undefined} {...read}>{list(12).map(i => <i key={i} data-full={i < months || undefined} style={{ height: `${(i + 1) / 12 * 100}%`, '--i': Math.max(0, i - 8) }} />)}</span>
  </span></Card>;
}
export const MonthByMonth = () => <TwoAndRows><Squares /><Year /></TwoAndRows>;

// ── 6B ──
const Chart = ({ value, name, when, label, heights, at, read, up }) => <span className={t.open} aria-hidden="true">
  <span className={s.head}><span className={`${s.big} ${t.huge} ${up ? s.up : ''}`}><Roll value={value} symbol="₾" still={read.still} /></span><span className={s.when}><Fade text={when} still={read.still} /></span></span>
  <span className={t.name}>{name}</span>{label}
  <span className={t.tall} data-read={read.still || undefined} {...read.bind}>{heights.map((h, i) => <i key={i} data-full={(up ? i < at : i >= at) || undefined}><b style={{ height: `${h}%`, '--i': Math.min(12, Math.max(0, i - 6)) }} /></i>)}</span>
</span>;

function Down() {
  const [on, bind] = useOn(), [at, read] = useRead(24), bar = at ?? (on ? 18 : 6), n = bar * 2;
  return <Card group={loansGroup} on={on} bind={bind}><Chart value={ka(loan.left(n))} name="დარჩენილი სესხი" when={`${n} თვე`} label={<LoanRate />}
    heights={list(24).map(i => Math.max(2, loan.left((i + 1) * 2) / loan.amount * 100))} at={bar} read={{ still: at !== null, bind: read }} /></Card>;
}
function Up() {
  const [on, bind] = useOn(), [at, read] = useRead(24), bar = at ?? (on ? 18 : 6);
  return <Card group={depositsGroup} on={on} bind={bind}><Chart up value={`+${ka(earned(bar, 24))}`} name="შენი სარგებელი" when={`${bar} თვე`} label={<span className={s.label}>{ka(AMOUNT)} ₾, წლიური {percent(yearly('term', 24))}</span>}
    heights={list(24).map(i => (i + 1) / 24 * 100)} at={bar} read={{ still: at !== null, bind: read }} /></Card>;
}
export const DownAndUp = () => <TwoAndRows><Down /><Up /></TwoAndRows>;

// ── 6C ──
const Message = ({ className, title, children }) => <span className={`${t.message} ${className}`}><CheckFilled size={24} /><span>{title}</span>{children}</span>;
function Arrives() {
  const [on, bind] = useOn();
  return <Card group={loansGroup} on={on} bind={bind}><span className={t.stage} aria-hidden="true">
    <BlueCard className={t.blue} />
    <Message className={t.first} title="სესხი დამტკიცდა" />
    <Message className={t.second} title="თანხა ჩაგერიცხა"><b>+{ka(loan.amount)} ₾</b></Message>
  </span></Card>;
}

// Money put in when there was some to spare: [month, ₾, months it earns until the year is over]. The interest comes at the end of the term.
const PUT = [['სექტემბერი', 150, 4], ['ივნისი', 300, 7], ['მარტი', 200, 10], ['იანვარი', 500, 12]];
const rate = yearly('growing', 12), saved = PUT.reduce((a, x) => a + x[1], 0), interest = Math.round(PUT.reduce((a, [, v, n]) => a + v * rate / 100 * n / 12, 0));
function Grows() {
  const [on, bind] = useOn();
  return <Card group={depositsGroup} on={on} bind={bind}><span className={s.panel} aria-hidden="true">
    <span className={s.head}><span className={s.big}><Roll value={ka(on ? saved + interest : saved)} symbol="₾" /></span></span>
    <span className={s.label}>ზრდადი ანაბარი, წლიური {percent(rate)}</span>
    <span className={t.feed}><span className={t.list}>
      <span className={t.row}><span>სარგებელი</span><b className={s.up}>+{interest} ₾</b></span>
      {PUT.map(([name, v]) => <span className={t.row} key={name}><span>{name}</span><b>+{v} ₾</b></span>)}
    </span></span>
  </span></Card>;
}
export const InTheApp = () => <TwoAndRows><Arrives /><Grows /></TwoAndRows>;
