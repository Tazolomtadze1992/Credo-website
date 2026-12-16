'use client';

import { useRef } from 'react';
import p from '../products/products.module.css';
import { CalculatorDialog, RateIcon } from './RateCalculator';
import { UPDATED, currencies, rate, signed } from './rates-data.mjs';
import Grid, { ActionCell, Cell } from '../sections/grid';
import g from '../grid/swiss-grid.module.css';
import x from '../sections/sections.module.css';
import r from './rates.module.css';

const Delta = ({ c }) => <span className={r.delta} data-dir={c.change >= 0 ? 'up' : 'down'}>
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d={c.change >= 0 ? 'M5 8.5V1.5M2 4.5l3-3 3 3' : 'M5 1.5v7M2 5.5l3 3 3-3'} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
  {signed(c.change)}
</span>;

// One currency: the rates people get, then the National Bank's.
export function RateCell({ currency: c }) {
  return <Cell>
    <span className={x.gTop}><img className={x.flag} src={c.flag} alt="" width="22" height="15" /><span className={x.gPairCode}>{c.code} / GEL</span></span>
    <dl className={`${x.gPair} ${x.gRates}`}>
      <div><dt>ყიდვა</dt><dd>{rate(c.mobile.buy)}</dd></div>
      <div><dt>გაყიდვა</dt><dd>{rate(c.mobile.sell)}</dd></div>
    </dl>
    <dl className={`${x.gPair} ${x.gOfficial}`}>
      <div><dt>ეროვნული ბანკი</dt><dd>{rate(c.official)}<Delta c={c} /></dd></div>
    </dl>
  </Cell>;
}

/* The same grid and cells as the transfers tabs; the fourth cell is the calculator. The rates people get are
   the big numbers; the National Bank's is small, named, at the foot. */
function RatesGrid({ onCalc }) {
  return <Grid cols={4} rows={4}>
    {currencies.map(c => <li key={c.code}><RateCell currency={c} /></li>)}
    <ActionCell icon={<RateIcon kind="calc" size={24} />} kind="calc" title="კალკულატორი" text="დაითვალე, რამდენს მიიღებ Mycredo-ში." action="გამოთვლა" onClick={onCalc} />
  </Grid>;
}

export default function Rates() {
  const dialog = useRef(null);
  function openCalc() {
    document.documentElement.style.overflow = 'hidden';
    dialog.current?.showModal();
  }
  return <>
    <div className={`${p.variantBody} ${r.body}`}><RatesGrid onCalc={openCalc} /><p className={`${r.foot} ${g.foot}`}>განახლდა {UPDATED}</p></div>
    <CalculatorDialog dialogRef={dialog} />
  </>;
}
