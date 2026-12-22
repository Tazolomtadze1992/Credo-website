'use client';

// სესხი ციფრულად, a loan's own page: three layouts (Layouts.jsx), each in two designs, "Variant 3" of /emigrants and the Swiss grid, to
// compare in DialKit (22 Dec 2026). It opens with Variant 3 and the first layout. Once one is picked, the rest goes away.
import dynamic from 'next/dynamic';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import HeaderSwitch from '../../../components/nav-variants/HeaderSwitch';
import { BottomBarLayout, CalculatorLayout, PhotoLayout } from './Layouts';
import { BARS, DESIGNS, LAYOUTS, PURPOSES } from './looks.mjs';
import { useLoan } from './use-loan';
import l from './layouts.module.css';

const LoanDial = dynamic(() => import('./LoanDial'), { ssr: false });
const LAYOUT = { 1: CalculatorLayout, 2: PhotoLayout, 3: BottomBarLayout };
const known = (list, value) => (list.some(o => o.value === value) ? value : list[0].value);

export default function LoanPage({ initial }) {
  const [design, setDesign] = useState(known(DESIGNS, initial.design)), [layout, setLayout] = useState(known(LAYOUTS, initial.layout)), [bar, setBar] = useState(known(BARS, initial.bar)), [purpose, setPurpose] = useState(known(PURPOSES, initial.purpose));
  const loan = useLoan(), Layout = LAYOUT[layout];
  // Another layout is another page, so it starts from the top; the other design keeps your place
  const shown = useRef(layout);
  useLayoutEffect(() => { if (shown.current !== layout) scrollTo({ top: 0, behavior: 'instant' }); shown.current = layout; }, [layout]);
  useEffect(() => {
    const url = new URL(window.location.href), keep = (key, value, on) => (on ? url.searchParams.set(key, value) : url.searchParams.delete(key));
    keep('design', design, design !== DESIGNS[0].value);
    keep('layout', layout, layout !== LAYOUTS[0].value);
    keep('bar', bar, layout === '3' && bar !== BARS[0].value);
    keep('purpose', purpose, layout !== '1' && purpose !== PURPOSES[0].value);
    window.history.replaceState(null, '', url);
  }, [design, layout, bar, purpose]);
  return <div className={l.root} data-design={design}>
    <a className="skip-link" href="#loan-main">გადასვლა შინაარსზე</a>
    <HeaderSwitch position="above" />
    <main id="loan-main" className={l.main}><Layout loan={loan} bar={bar} purpose={purpose} /></main>
    {!initial.embed && <LoanDial design={design} setDesign={setDesign} layout={layout} setLayout={setLayout} bar={bar} setBar={setBar} purpose={purpose} setPurpose={setPurpose} />}
  </div>;
}
