'use client';

// Loans and deposits (spec #6, #7) in two tabs, three across, with a thin line between neighbours. A cell has one big rate,
// the effective one (or the other currencies) under it, then the amount, the length and the main benefit. One button, the
// calculator (calc-events.js), whose window ends in the application, and a link to the product's page.
import { useEffect, useId, useRef, useState } from 'react';
import Button from '../../../components/Button';
import { DEPOSITS_URL, LOAN_FORM_URL } from '../emigrants-data.mjs';
import SwissTabs from '../grid/SwissTabs';
import { openCalculator } from './calc-events';
import l from './loans-deposits.module.css';
import { products } from './loans-data.mjs';
import MoreLink from './more-link';
import { useGlide } from './use-glide';
import x from './sections.module.css';

const TABS = [
  { id: 'loan', label: 'სესხები', short: 'სესხები', all: 'ყველა სესხი', href: LOAN_FORM_URL },
  { id: 'deposit', label: 'ანაბრები', short: 'ანაბრები', all: 'ყველა ანაბარი', href: DEPOSITS_URL },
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
    <div className={l.actions}>
      <Button variant="secondary" size="small" onClick={() => openCalculator(p.kind, p)} aria-label={`გამოთვალე: ${p.title}`}>გამოთვალე</Button>
      <MoreLink href={p.href} aria-label={`გაიგე მეტი: ${p.title}`}>გაიგე მეტი</MoreLink>
    </div>
  </div>;
}

export const LoanList = ({ items }) => <ul className={l.list}>{items.map(p => <li key={p.id}><LoanCell product={p} /></li>)}</ul>;

export default function LoansDeposits() {
  const id = useId();
  const [tab, setTab] = useState('loan');
  const panels = useRef(null);
  const beforeSwitch = useGlide(panels, tab);
  function choose(next, how) {
    if (next === tab) return;
    if (!how?.keys) beforeSwitch();
    setTab(next);
  }
  // A link to #deposits opens that tab
  useEffect(() => {
    const open = () => { if (window.location.hash === '#deposits') { setTab('deposit'); panels.current.closest('section')?.scrollIntoView(); } };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);
  const { all, href } = TABS.find(t => t.id === tab);
  return <div className={x.transferFrame}>
    <SwissTabs tabs={TABS} value={tab} onChange={choose} id={id} label="სესხები და ანაბრები" />
    <div ref={panels} className={x.panels}>
      {TABS.map(t => <div key={t.id} id={`${id}-${t.id}-panel`} className={l.panel} role="tabpanel" aria-labelledby={`${id}-${t.id}`} hidden={t.id !== tab}>
        <LoanList items={LIST.filter(p => p.kind === t.id)} />
      </div>)}
    </div>
    <MoreLink href={href}>{all}</MoreLink>
  </div>;
}
