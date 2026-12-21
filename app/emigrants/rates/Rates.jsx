'use client';

import { useState } from 'react';
import Flag from '../../../components/Flag';
import { Change } from '../../../components/icons';
import p from '../products/products.module.css';
import { CalculatorWindow } from './RateCalculator';
import { UPDATED, currencies, rate, signed } from './rates-data.mjs';
import { useLines } from '../grid/lines';
import Grid, { ActionCell, Cell } from '../sections/grid';
import x from '../sections/sections.module.css';
import r from './rates.module.css';

const Delta = ({ c }) => <span className={r.delta} data-dir={c.change >= 0 ? 'up' : 'down'}>
  <Change up={c.change >= 0} />
  {signed(c.change)}
</span>;

// One currency: the rates people get, then the National Bank's.
export function RateCell({ currency: c }) {
  return <Cell>
    <span className={x.gTop}><Flag src={c.flag} /><span className={x.gPairCode}>{c.code} / GEL</span></span>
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
  return <Grid>
    {currencies.map(c => <li key={c.code}><RateCell currency={c} /></li>)}
    <ActionCell kind="calc" title="კალკულატორი" text="დაითვალე, რამდენს მიიღებ Mycredo-ში." action="გამოთვლა" onClick={onCalc} />
  </Grid>;
}

export default function Rates() {
  const [open, setOpen] = useState(false);
  return <>
    <div className={`${p.variantBody} ${r.body}`}><RatesGrid onCalc={() => setOpen(true)} /><p className={r.foot} data-lined={useLines() || undefined}>განახლდა {UPDATED}</p></div>
    <CalculatorWindow open={open} onClose={() => setOpen(false)} />
  </>;
}
