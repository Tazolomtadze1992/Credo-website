'use client';

// The two ways to ask (bars to drag, or fields to type and pick in) and the answer. The number's motion and the fields are the ones
// of the calculator on /emigrants.
import { useState } from 'react';
import Button from '../../../components/Button';
import Field from '../../../components/Field';
import Select from '../../../components/Select';
import Roll from '../../emigrants/calculators/polished/Roll';
import { Amount } from '../../emigrants/sections/Calculators';
import Bar from './Bar';
import { APPLY, applyLabel } from './digital-data.mjs';
import { AMOUNTS, MONTHS, lari } from './use-loan';
import c from './calculator.module.css';

const months = n => `${n} თვე`;
const TERMS = [4, 6, 12, 18, 24, 36, 48];

export const Apply = props => <Button href={APPLY} target="_blank" rel="noreferrer" {...props}>{applyLabel}</Button>;

export const Bars = ({ loan, small, className = c.ask }) => <div className={className}>
  <Bar small={small} label="სესხის თანხა" steps={AMOUNTS} value={loan.amount} onChange={loan.setAmount} format={lari} />
  <Bar small={small} label="ვადა" steps={MONTHS} value={loan.months} onChange={loan.setMonths} format={months} />
</div>;

export function Fields({ loan }) {
  const [left, setLeft] = useState(false);
  const terms = TERMS.includes(loan.months) ? TERMS : [...TERMS, loan.months].sort((a, b) => a - b);
  return <form className={`${c.ask} ${c.fields}`} onSubmit={e => { e.preventDefault(); document.activeElement.blur(); }}>
    <Amount label="სესხის თანხა" symbol="₾" value={loan.amount} onChange={loan.setAmount} error={loan.error} wrong={loan.over || (left && loan.wrong)} onBlur={() => setLeft(true)} enterKeyHint="done" />
    <Field label="ვადა"><Select value={String(loan.months)} options={terms.map(n => [String(n), months(n)])} onChange={v => loan.setMonths(+v)} /></Field>
  </form>;
}

// The digits move only after a pick from the list; under a dragged bar or while typing they change at once
export function Answer({ loan, still = true, lines = loan.lines }) {
  return <>
    <p className={c.answer} data-off={loan.wrong || undefined}><span>ყოველთვიური შენატანი</span>
      <output aria-live="polite"><Roll value={loan.payment} symbol={loan.wrong ? '' : '₾'} still={still} /></output></p>
    {lines.length > 0 && <dl className={c.lines}>{lines.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>}
  </>;
}
