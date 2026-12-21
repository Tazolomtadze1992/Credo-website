'use client';

// Loans and deposits (spec #6, #7) in two tabs, three across, with a thin line between neighbours. A cell has one big rate,
// the effective one (or the other currencies) under it, then the amount, the length and the main benefit. One button, the
// calculator (calc-events.js), whose window ends in the application, and a link to the product's page.
import { useEffect, useId, useState } from 'react';
import Actions from '../../../components/Actions';
import Button from '../../../components/Button';
import MoreLink from '../../../components/MoreLink';
import { DEPOSITS_URL, LOAN_FORM_URL } from '../emigrants-data.mjs';
import { useLoansGrid } from '../grid/lines';
import g from '../grid/swiss-grid.module.css';
import { openCalculator } from './calc-events';
import l from './loans-deposits.module.css';
import { products } from './loans-data.mjs';
import TabFrame from './TabFrame';

const TABS = [
  { id: 'loan', label: 'სესხები', all: 'ყველა სესხი', href: LOAN_FORM_URL },
  { id: 'deposit', label: 'ანაბრები', all: 'ყველა ანაბარი', href: DEPOSITS_URL },
];
const ORDER = ['mortgage', 'consumer', 'credit', 'term', 'growing', 'saving'];
const LIST = ORDER.map(id => products.find(p => p.id === id));

export function LoanCell({ product: p }) {
  const [label, number, after] = p.main;
  return <div className={l.cell}>
    <h3 className={l.title}>{p.title}</h3>
    <p className={l.main}><span>{label}</span><b>{number}</b>{after && <small>{after}</small>}</p>
    <p className={l.second}>{p.second}</p>
    <ul className={l.facts}>{p.facts.map(fact => <li key={fact}>{fact}</li>)}</ul>
    <Actions className={l.actions}>
      <Button variant="secondary" onClick={() => openCalculator(p.kind, p)} aria-label={`გამოთვალე: ${p.title}`}>გამოთვალე</Button>
      <MoreLink plain href={p.href} aria-label={`გაიგე მეტი: ${p.title}`}>გაიგე მეტი</MoreLink>
    </Actions>
  </div>;
}

export function LoanList({ items }) {
  const grid = useLoansGrid();
  const list = <ul className={l.list} data-grid={grid ?? undefined}>{items.map(p => <li key={p.id}><LoanCell product={p} /></li>)}</ul>;
  return grid ? <div className={g.room} data-line-ends={grid === 'open' ? 'top' : ''}>{list}</div> : list;
}

export default function LoansDeposits() {
  const id = useId();
  const [tab, setTab] = useState('loan');
  // A link to #deposits opens that tab
  useEffect(() => {
    const open = () => { if (window.location.hash === '#deposits') { setTab('deposit'); document.getElementById(`${id}-deposit-panel`).closest('section')?.scrollIntoView(); } };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [id]);
  const { all, href } = TABS.find(t => t.id === tab);
  return <TabFrame tabs={TABS} value={tab} onChange={setTab} id={id} label="სესხები და ანაბრები" link={<MoreLink href={href}>{all}</MoreLink>}>
    {TABS.map(t => <div key={t.id} id={`${id}-${t.id}-panel`} className={l.panel} role="tabpanel" aria-labelledby={`${id}-${t.id}`} hidden={t.id !== tab}>
      <LoanList items={LIST.filter(p => p.kind === t.id)} />
    </div>)}
  </TabFrame>;
}
