'use client';

// სესხი ციფრულად, a loan's own page: two layouts (Layouts.jsx), each in two designs, "Variant 3" of /emigrants and the Swiss grid, to
// compare in DialKit (22 Dec 2026). What it opens with stands in looks.mjs (FIRST). Once one is picked, the rest goes away.
import dynamic from 'next/dynamic';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import HeaderSwitch from '../../../components/nav-variants/HeaderSwitch';
import SiteFooter from '../../../components/SiteFooter';
import { CalculatorLayout, PhotoLayout } from './Layouts';
import { DESIGNS, FIRST, INCOMES, LAYOUTS } from './looks.mjs';
import { useLoan } from './use-loan';
import l from './layouts.module.css';

const LoanDial = dynamic(() => import('./LoanDial'), { ssr: false });
const LAYOUT = { 1: CalculatorLayout, 2: PhotoLayout };
const known = (list, value, first) => (list.some(o => o.value === value) ? value : first);

export default function LoanPage({ initial }) {
  const [design, setDesign] = useState(known(DESIGNS, initial.design, FIRST.design)), [layout, setLayout] = useState(known(LAYOUTS, initial.layout, FIRST.layout)), [income, setIncome] = useState(known(INCOMES, initial.income, FIRST.income));
  const loan = useLoan(), Layout = LAYOUT[layout];
  // Another layout is another page, so it starts from the top; the other design keeps your place
  const shown = useRef(layout);
  useLayoutEffect(() => { if (shown.current !== layout) scrollTo({ top: 0, behavior: 'instant' }); shown.current = layout; }, [layout]);
  useEffect(() => {
    const url = new URL(window.location.href), keep = (key, value, on) => (on ? url.searchParams.set(key, value) : url.searchParams.delete(key));
    keep('design', design, design !== FIRST.design);
    keep('layout', layout, layout !== FIRST.layout);
    keep('income', income, layout === '2' && income !== FIRST.income);
    ['bar', 'purpose'].forEach(old => url.searchParams.delete(old)); // from links sent before 23 Dec 2026
    window.history.replaceState(null, '', url);
  }, [design, layout, income]);
  return <div className={l.root} data-design={design}>
    <a className="skip-link" href="#loan-main">გადასვლა შინაარსზე</a>
    <HeaderSwitch position="above" />
    <main id="loan-main" className={l.main}><Layout loan={loan} income={income} /></main>
    <SiteFooter />
    {!initial.embed && <LoanDial design={design} setDesign={setDesign} layout={layout} setLayout={setLayout} income={income} setIncome={setIncome} />}
  </div>;
}
