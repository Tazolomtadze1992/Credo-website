'use client';

// Homepage header. Without a query it shows J · Blue bar, the default proposal.
// `?nav=j-classic|j` picks a header and shows the variant picker (yesterday's Menu J vs the blue bar). `position="above"` lifts the picker
// over a page's own one (the offers page has its Drawer · Sidebar · Chips picker at the bottom).
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MenuJHeader } from './MenuJHeader';
import '../../app/prototypes/dayavi/picker.css';
import './nav-variants.css';

const MenuJClassicHeader = () => <MenuJHeader layout="classic" />;

const VARIANTS = [
  { id: 'j-classic', label: 'J · Before', Header: MenuJClassicHeader },
  { id: 'j', label: 'J · Blue bar', Header: MenuJHeader },
];

export default function HeaderSwitch({ position }) {
  const [selected, setSelected] = useState(null);
  const [ready, setReady] = useState(false);
  const itemRefs = useRef([]), highlightRef = useRef(null);
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('nav');
    const index = VARIANTS.findIndex(v => v.id === requested);
    if (index >= 0) setSelected(index);
  }, []);
  useEffect(() => {
    if (selected === null) return;
    let second;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setReady(true)); });
    const keyDown = event => {
      // Stacked over a page's own picker, the number keys belong to that one.
      if (position || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable || event.metaKey || event.ctrlKey || event.altKey) return;
      const number = Number.parseInt(event.key, 10);
      if (number >= 0 && number < VARIANTS.length) choose(number);
    };
    document.addEventListener('keydown', keyDown);
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); document.removeEventListener('keydown', keyDown); };
  }, [selected === null]);
  useLayoutEffect(() => {
    const measure = () => {
      const item = itemRefs.current[selected];
      if (!item || !highlightRef.current) return;
      highlightRef.current.style.width = `${item.offsetWidth}px`;
      highlightRef.current.style.transform = `translateX(${item.offsetLeft}px)`;
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [selected]);
  function choose(index) {
    setSelected(index);
    const url = new URL(window.location.href);
    url.searchParams.set('nav', VARIANTS[index].id);
    window.history.replaceState(null, '', url);
  }
  if (selected === null) return <MenuJHeader />;
  const { Header } = VARIANTS[selected];
  return <>
    <Header key={selected} />
    <nav className="proto-picker" aria-label="Navigation variants" data-position={position} data-ready={ready ? '' : undefined}>
      <span ref={highlightRef} className="proto-picker-highlight" aria-hidden="true" />
      {VARIANTS.map((v, index) => <button key={v.id} ref={el => { itemRefs.current[index] = el; }} className="proto-picker-item" data-active={index === selected ? '' : undefined} aria-current={index === selected ? 'true' : undefined} onClick={() => choose(index)}>{v.label.replaceAll(' ', ' ')}</button>)}
    </nav>
  </>;
}
