'use client';

// Loans and deposits (spec #6, #7) between the expats page's simple lines: three loans over three deposits, all six in view. Below 1200px,
// where six would be a very long column, they are in two tabs. A cell is like the expats' loans: one big rate, the
// effective one (or the other currencies) under it, then the amount, the length and the main benefit.
// "გამოთვალე" opens the calculator window for that product (calc-events.js), and the application is there.
import { useEffect, useId, useRef, useState } from 'react';
import Button from '../../../components/Button';
import { DEPOSITS_URL, LOAN_FORM_URL } from '../emigrants-data.mjs';
import SwissTabs from '../grid/SwissTabs';
import { useReview } from '../grid/review';
import ProductIcon from '../products/ProductIcon';
import { LoanLead, LoanTickets } from './LoanIdeas';
import LoansPhoto from './LoansPhoto';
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
const APPLY = { loan: 'შეავსე განაცხადი', deposit: 'გახსენი ანაბარი' };

// The cell is 'shift-nudge': one button, the calculator, whose window ends in the application, and a link to the product's
// page. The rest is review only (?cards=, the bar at the bottom). `name`: the name is the link to the product's page.
// `few`: the same facts in fewer lines. `actions`: what stands beside the button.
const CELLS = {
  'shift-nudge': { actions: ['about'] },
  before: { actions: ['apply'] },
  'interface-craft': { name: true, few: true, actions: ['apply'] },
  claude: { name: true, few: true, actions: [] },
};

export function LoanCell({ product: p }) {
  const { cards } = useReview(), cell = CELLS[cards];
  const [label, number, after] = p.main;
  const page = { href: p.href, target: '_blank', rel: 'noreferrer' }, about = `გაიგე მეტი: ${p.title}`;
  return <div className={l.cell} data-ui="loan" data-cell={cards}>
    <h3 className={l.title}>{cell.name ? <a className={l.name} {...page}>{p.title}<ProductIcon kind="arrow" size={18} /></a> : p.title}</h3>
    {cards === 'before' && <a className={l.about} data-ui="about" {...page} aria-label={about}>გაიგე მეტი</a>}
    <p className={l.main} data-ui="number">{!cell.few && <span>{label}</span>}<b>{number}</b>{after && <small>{after}</small>}</p>
    <p className={l.second}>{cell.few ? p.line : p.second}</p>
    <ul className={l.facts}>{(cell.few ? p.short : p.facts).map(fact => <li key={fact}>{fact}</li>)}</ul>
    <div className={l.actions} data-ui="actions">
      <Button variant="secondary" size="small" onClick={() => openCalculator(p.kind, p)} aria-label={`გამოთვალე: ${p.title}`}>გამოთვალე</Button>
      {cell.actions.includes('apply') && <MoreLink href={p.apply} aria-label={`${APPLY[p.kind]}: ${p.title}`}>{APPLY[p.kind]}</MoreLink>}
      {cell.actions.includes('about') && <MoreLink href={p.href} aria-label={about}>გაიგე მეტი</MoreLink>}
    </div>
  </div>;
}

export const LoanList = ({ items }) => <ul className={l.list} data-ui="loans">{items.map(p => <li key={p.id}><LoanCell product={p} /></li>)}</ul>;

// six: both groups in view on a wide screen. Without it there are tabs at every size (review only).
function LoansGrid({ six }) {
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
  const { idea, tabs } = useReview(), List = { tickets: LoanTickets, lead: LoanLead }[idea] ?? LoanList;
  const { all, href } = TABS.find(t => t.id === tab);
  return <div className={`${x.transferFrame} ${l.frame}`} data-six={six || undefined}>
    <SwissTabs design={tabs} tabs={TABS} value={tab} onChange={choose} id={id} label="სესხები და ანაბრები" />
    <div ref={panels} className={x.panels}>
      {TABS.map(t => <div key={t.id} id={`${id}-${t.id}-panel`} className={l.panel} role="tabpanel" aria-labelledby={`${id}-${t.id}`} hidden={t.id !== tab}>
        <List items={LIST.filter(p => p.kind === t.id)} />
      </div>)}
    </div>
    <MoreLink href={href}>{all}</MoreLink>
  </div>;
}

export default function LoansDeposits() {
  const { loans } = useReview();
  return loans === 'photo' ? <LoansPhoto /> : <LoansGrid six={loans === 'six'} />;
}
