'use client';

// The tabs over a section: one word in each, a gray track with a white pill on the picked one. 36 high, so a button stays the
// bigger thing. Picked by Tazo out of ten looks, 17 Dec 2026. Beside buttons and in forms use Switch.jsx, which is 44 high.
//   <SectionTabs tabs={[{ id, label, panel }]} value onChange id label />
import { useLayoutEffect } from 'react';
import { Tabs, useTabKeys } from './Switch';
import t from './SectionTabs.module.css';

// Every part is as wide as its word, so the pill (the first thing in the rail) is measured. The first time, and on a resize, it is
// put in place without moving.
export function useSlidingMark(rail, value) {
  useLayoutEffect(() => {
    const el = rail.current, pill = el.firstElementChild;
    const place = () => {
      const box = el.getBoundingClientRect(), picked = el.querySelector('[aria-selected=true],label:has(:checked)').getBoundingClientRect();
      pill.style.width = `${picked.width}px`;
      pill.style.translate = `${picked.left - box.left}px 0`;
    };
    const jump = () => { pill.style.transition = 'none'; place(); pill.getBoundingClientRect(); pill.style.transition = ''; };
    if (pill.style.width) place(); else jump();
    let first = true;
    const observer = new ResizeObserver(() => { if (first) first = false; else jump(); });
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, rail]);
}

export default function SectionTabs({ tabs, value, onChange, id, label }) {
  const { ref: rail, ...keys } = useTabKeys(tabs, value, onChange);
  useSlidingMark(rail, value);
  return <div ref={rail} className={t.rail} role="tablist" aria-label={label} {...keys}>
    <i className={t.pill} aria-hidden="true" />
    <Tabs tabs={tabs} value={value} onChange={onChange} id={id} look={t.tab} />
  </div>;
}
