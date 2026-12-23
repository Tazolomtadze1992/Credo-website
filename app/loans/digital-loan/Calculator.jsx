'use client';

// The two ways to ask (bars to drag, or fields to type and pick in) and the answer. The fields are the ones of the
// calculator on /emigrants and the answer is every calculator's (components/LoanAnswer.jsx).
import { useState } from 'react';
import Button from '../../../components/Button';
import Field from '../../../components/Field';
import LoanAnswer from '../../../components/LoanAnswer';
import Select from '../../../components/Select';
import { Amount } from '../../emigrants/sections/Calculators';
import Bar from './Bar';
import { APPLY, applyLabel } from './digital-data.mjs';
import { AMOUNTS, MONTHS, lari } from './use-loan';
import c from './calculator.module.css';

const months = n => `${n} თვე`;
const TERMS = [4, 6, 12, 18, 24, 36, 48];

export const Apply = props => <Button href={APPLY} target="_blank" rel="noreferrer" {...props}>{applyLabel}</Button>;

export const Bars = ({ loan }) => <div className={c.ask}>
  <Bar label="სესხის თანხა" steps={AMOUNTS} value={loan.amount} onChange={loan.setAmount} format={lari} />
  <Bar label="ვადა" steps={MONTHS} value={loan.months} onChange={loan.setMonths} format={months} />
</div>;

export function Fields({ loan }) {
  const [left, setLeft] = useState(false);
  const terms = TERMS.includes(loan.months) ? TERMS : [...TERMS, loan.months].sort((a, b) => a - b);
  return <form className={`${c.ask} ${c.fields}`} onSubmit={e => { e.preventDefault(); document.activeElement.blur(); }}>
    <Amount label="სესხის თანხა" symbol="₾" value={loan.amount} onChange={loan.setAmount} error={loan.error} wrong={loan.over || (left && loan.wrong)} onBlur={() => setLeft(true)} enterKeyHint="done" />
    <Field label="ვადა"><Select value={String(loan.months)} options={terms.map(n => [String(n), months(n)])} onChange={v => loan.setMonths(+v)} /></Field>
  </form>;
}

export const Answer = ({ loan, ...rest }) => <LoanAnswer payment={loan.payment} rate={loan.rate} effective={loan.effective} off={loan.wrong} {...rest} />;
