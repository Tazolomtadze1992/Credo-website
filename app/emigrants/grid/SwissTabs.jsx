'use client';

// The tabs above a section: transfers and rates, loans and deposits. A gray track and a white pill.
// 'title' and 'dash' are still under review on /promotions (promo-top.jsx); remove them with that review.
import { useLayoutEffect, useRef } from 'react';
import t from './swiss-tabs.module.css';

export default function SwissTabs({ design = 'pills', tabs, value, onChange, id, label }) {
  const rail = useRef(null), mark = useRef(null);
  // the switch needs no measuring: its pill slides by index. Title has no mark at all, only its words change colour.
  const slides = design === 'pills', measured = design === 'dash';
  const at = tabs.findIndex(tab => tab.id === value);

  // The dashed slot takes the picked label's own width, so it is measured. A resize, or the first time, puts it in place
  // without moving.
  useLayoutEffect(() => {
    if (!measured) return;
    const el = mark.current;
    const place = () => {
      // not offsetWidth: labels are rarely whole pixels wide
      const box = rail.current.getBoundingClientRect(), picked = rail.current.querySelector('[aria-selected=true]').getBoundingClientRect();
      el.style.width = `${picked.width}px`;
      el.style.translate = `${picked.left - box.left}px 0`;
    };
    place();
    let first = true;
    const observer = new ResizeObserver(() => {
      if (first) { first = false; return; }
      el.style.transition = 'none';
      place();
      el.getBoundingClientRect();
      el.style.transition = '';
    });
    observer.observe(rail.current);
    return () => observer.disconnect();
  }, [measured, value]);

  function onKeyDown(e) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : step ? (at + step + tabs.length) % tabs.length : -1;
    if (next < 0) return;
    e.preventDefault();
    rail.current.dataset.keys = '';
    onChange(tabs[next].id, { keys: true });
    rail.current.querySelectorAll('[role=tab]')[next].focus();
  }

  return <div ref={rail} className={t.rail} data-design={design} style={slides ? { '--n': tabs.length, '--i': at } : undefined} role="tablist" aria-label={label} onKeyDown={onKeyDown}
    onPointerDown={() => { delete rail.current.dataset.keys; }}>
    {slides && <i className={t.thumb} aria-hidden="true" />}
    {measured && <i ref={mark} className={t.mark} aria-hidden="true" />}
    {tabs.map(tab => <button key={tab.id} type="button" role="tab" id={`${id}-${tab.id}`} aria-selected={tab.id === value} tabIndex={tab.id === value ? 0 : -1} className={t.tab}
      aria-controls={`${id}-${tab.panel ?? tab.id}-panel`} onClick={() => onChange(tab.id)}>
      <span>{tab.label}</span><span data-short>{tab.short}</span>
    </button>)}
  </div>;
}
