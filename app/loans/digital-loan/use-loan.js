'use client';

// How much, for how long, and what it costs a month. One state for the whole page, so it stays the same when the layout changes.
import { useState } from 'react';
import { ka } from '../../emigrants/sections/loans-data.mjs';
import { LOAN } from './digital-data.mjs';

const count = (from, to, step) => Array.from({ length: (to - from) / step + 1 }, (_, i) => from + i * step);
// By 500 up to 10 000 and by 1000 after it: small loans get a fair part of the bar
export const AMOUNTS = [...count(LOAN.min, 10000, 500), ...count(11000, LOAN.max, 1000)];
export const MONTHS = count(LOAN.from, LOAN.to, 1);
export const lari = v => `${ka(v)} ₾`.replaceAll(' ', '\u00a0'); // never split over two lines

export function useLoan() {
  const [amount, setAmount] = useState(10000), [months, setMonths] = useState(24);
  const wrong = amount < LOAN.min || amount > LOAN.max, m = LOAN.rate / 1200;
  const payment = amount * m / (1 - (1 + m) ** -months);
  const shown = v => (wrong ? '–' : `${ka(v, 2)} ₾`);
  return {
    amount, setAmount, months, setMonths, wrong, over: amount > LOAN.max,
    error: amount > LOAN.max ? `მაქსიმუმ ${lari(LOAN.max)}` : `მინიმუმ ${lari(LOAN.min)}`,
    payment: wrong ? '–' : ka(payment, 2),
    lines: [['საორიენტაციო განაკვეთი', `${LOAN.rate}%`], ['ეფექტური განაკვეთი', `${ka(LOAN.effective, 2)}%`], ['სულ პროცენტი', shown(payment * months - amount)], ['სულ დასაფარი', shown(payment * months)]],
  };
}
