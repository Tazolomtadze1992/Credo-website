'use client';

// The tabs above a grid: transfers and rates, loans and deposits. Designs for review are listed in review.jsx (TAB_LOOKS).
import { useLayoutEffect, useRef } from 'react';
import t from './swiss-tabs.module.css';

export default function SwissTabs({ design, tabs, value, onChange, id, label }) {
  const rail = useRef(null), mark = useRef(null);
  // the two switches need no measuring: their pill slides by index. Title has no mark at all, only its words change colour.
  const pills = design === 'gray' || design === 'dark', slides = design === 'pills' || design === 'flat', words = design === 'title';
  const at = tabs.findIndex(tab => tab.id === value);

  // One mark moves between the tabs. It takes the picked label's own width, so it is measured. The pill is a window in a
  // dark copy of all the tabs: one value (clip-path) moves its both ends and turns the words dark exactly where it is.
  // A resize, or the first time, puts it in place without moving.
  useLayoutEffect(() => {
    if (slides || words) return;
    const el = mark.current;
    const place = () => {
      const tab = rail.current.querySelector('[aria-selected=true]');
      // not offsetWidth: labels are rarely whole pixels wide
      const box = rail.current.getBoundingClientRect(), picked = tab.getBoundingClientRect();
      const left = picked.left - box.left, width = picked.width;
      if (pills) el.style.clipPath = `inset(0 ${box.width - left - width}px 0 ${left}px round 999px)`;
      else { el.style.width = `${width}px`; el.style.translate = `${left}px 0`; }
    };
    place();
    rail.current.dataset.ready = '';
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
  }, [design, pills, slides, words, value]);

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
    {!pills && !slides && !words && <i ref={mark} key={design} className={t.mark} aria-hidden="true" />}
    {tabs.map(tab => <button key={tab.id} type="button" role="tab" id={`${id}-${tab.id}`} aria-selected={tab.id === value} tabIndex={tab.id === value ? 0 : -1} className={t.tab}
      aria-controls={`${id}-${tab.panel ?? tab.id}-panel`} onClick={() => onChange(tab.id)}>
      <span>{tab.label}</span><span data-short>{tab.short}</span>
    </button>)}
    {pills && <span ref={mark} className={t.lit} aria-hidden="true">{tabs.map(tab => <span key={tab.id} className={t.tab}><span>{tab.label}</span><span data-short>{tab.short}</span></span>)}</span>}
  </div>;
}
