'use client';

// Look 6: loans and deposits as two big cards that show the product at work, then the other two groups as closed rows.
//   Loans     a loan paid back month by month: pointing at the card pays the next month
//   Deposits  what a deposit earns: pointing at the card takes it from month 8 to month 12, and the sum counts on
import { CheckFilled } from '../../../../components/icons';
import Roll, { Fade } from '../../calculators/polished/Roll';
import { ka } from '../../sections/loans-data.mjs';
import { AMOUNT, Card, depositsGroup, earned, loan, LoanRate, loansGroup, percent, TwoAndRows, useOn, yearly } from './live-parts';
import s from './live.module.css';

const MONTHS = ['იანვარი', 'თებერვალი', 'მარტი'], PAID = 2; // the third is paid when the card is pointed at
const LENGTH = 12, REST_AT = 8;

function Loans() {
  const [on, bind] = useOn();
  return <Card group={loansGroup} on={on} bind={bind}><span className={s.panel} aria-hidden="true">
    <span className={s.head}><span className={s.big}>{ka(loan.amount)}<small>₾</small></span><span>{loan.months} თვე</span></span>
    <LoanRate />
    <span className={s.months}>{MONTHS.map((name, i) => <span key={name} className={s.month} data-paid={i < PAID || (on && i === PAID) || undefined}>
      <i><CheckFilled size={24} /></i><span>{name}</span><b>{loan.payment} ₾</b>
    </span>)}</span>
  </span></Card>;
}

function Deposits() {
  const [on, bind] = useOn(), months = on ? LENGTH : REST_AT;
  return <Card group={depositsGroup} on={on} bind={bind}><span className={s.panel} aria-hidden="true">
    <span className={s.head}><span className={`${s.big} ${s.up}`}><Roll value={`+${ka(earned(months, LENGTH))}`} symbol="₾" /></span><span className={s.when}><Fade text={`${months} თვე`} /></span></span>
    <span className={s.label}>{ka(AMOUNT)} ₾, წლიური {percent(yearly('term', LENGTH))}</span>
    <span className={s.bars}>{Array.from({ length: LENGTH }, (_, i) => <i key={i} data-full={i < months || undefined} style={{ height: `${(i + 1) / LENGTH * 100}%`, '--i': Math.max(0, i - REST_AT) }} />)}</span>
  </span></Card>;
}

export default function Live() { return <TwoAndRows><Loans /><Deposits /></TwoAndRows>; }
