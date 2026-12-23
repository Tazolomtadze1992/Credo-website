'use client';

// What the four "two cards, rows" looks share (Live.jsx and LiveMore.jsx): the card, the closed rows under it, when a card plays, and the
// two examples, counted from the bank's own rates (calcLoans and loans-data.mjs), the same ones the calculator uses.
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { calcLoans } from '../../emigrants-data.mjs';
import ProductIcon from '../../products/ProductIcon';
import p from '../../products/products.module.css';
import { ka } from '../../sections/loans-data.mjs';
import Open from '../Open';
import { deposits, external, sets } from '../range-data.mjs';
import b from './bentos.module.css';
import s from './live.module.css';

export const [loansGroup, depositsGroup, ...REST] = sets;
export const percent = v => `${String(v).replace('.', ',')}%`;

const sum = calcLoans.find(l => l.id === 'consumer'), m = sum.rate / 1200, monthly = sum.amount * m / (1 - (1 + m) ** -sum.months);
export const loan = {
  ...sum, payment: ka(monthly, 2),
  left: n => Math.max(0, Math.round(sum.amount * (1 + m) ** n - monthly * ((1 + m) ** n - 1) / m)), // still owed after n payments
};
export const yearly = (id, months) => deposits.find(d => d.id === id).calc.GEL[months];
export const AMOUNT = 10000;
export const earned = (months, length) => Math.round(AMOUNT * yearly('term', length) / 100 * months / 12);

// A mouse over the card or keyboard focus turns it on, and leaving turns it off. On touch it turns on once, when the card is in view.
export function useOn() {
  const ref = useRef(null), seen = useInView(ref, { amount: 0.95, once: true });
  const [touch, setTouch] = useState(false), [over, setOver] = useState(false);
  useEffect(() => { setTouch(matchMedia('(hover: none)').matches); }, []);
  return [over || (touch && seen), {
    ref,
    onPointerEnter: e => { if (e.pointerType === 'mouse') setOver(true); }, onPointerLeave: () => setOver(false),
    onFocus: e => { if (e.currentTarget.matches(':focus-visible')) setOver(true); }, onBlur: () => setOver(false),
  }];
}

// Which part of a chart the mouse is over, counted from 1 along the rows; null when it is somewhere else
export function useRead(cols, rows = 1) {
  const [at, setAt] = useState(null), part = (v, n) => Math.min(n - 1, Math.max(0, Math.floor(v * n)));
  return [at, {
    onPointerMove: e => {
      if (e.pointerType !== 'mouse') return;
      const r = e.currentTarget.getBoundingClientRect();
      setAt(part((e.clientY - r.top) / r.height, rows) * cols + part((e.clientX - r.left) / r.width, cols) + 1);
    },
    onPointerLeave: () => setAt(null),
  }];
}

export const Card = ({ group, on, bind, children }) => <a className={`${b.card} ${p.hot}`} href={group.href} data-on={on || undefined} {...bind} {...external}>
  <span className={b.copy}><h3>{group.title}</h3><p>{group.description}</p><span className={`${b.more} ${p.more}`}>გაიგე მეტი <ProductIcon kind="arrow" size={18} /></span></span>
  {children}
</a>;

// A loan's rate never stands without the effective one
export const LoanRate = ({ amount }) => <span className={s.label}><span>{amount && `${ka(loan.amount)} ₾, `}წლიური {percent(loan.rate)}-დან,</span> <span>ეფექტური {percent(loan.effective)}-დან</span></span>;

export const TwoAndRows = ({ children }) => <>
  <div className={`${p.variantBody} ${b.look} ${s.two}`}>{children}</div>
  <div className={s.rows}><Open groups={REST} first={[]} /></div>
</>;
