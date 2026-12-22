'use client';

// The tabs over a section: one word in each, a gray track with a white pill on the picked one. 36 high, so a button stays the
// bigger thing. Picked by Tazo out of ten looks, 17 Dec 2026. Beside buttons and in forms use Switch.jsx, which is 44 high.
//   <SectionTabs tabs={[{ id, label, panel }]} value onChange id label />
import { startTransition, useLayoutEffect } from 'react';
import { Tabs, Words, useTabKeys } from './Switch';
import t from './SectionTabs.module.css';

// Puts the pill, and the dark words cut to it (`data-words`, only in SectionTabs), over one part
function slide(el, part) {
  const pill = el.firstElementChild, words = el.querySelector('[data-words]');
  const box = el.getBoundingClientRect(), picked = part.getBoundingClientRect();
  pill.style.width = `${picked.width}px`;
  pill.style.translate = `${picked.left - box.left}px 0`;
  if (words) words.style.clipPath = `inset(4px ${box.right - picked.right}px 4px ${picked.left - box.left}px round 99px)`;
}

// Every part is as wide as its word, so the pill (the first thing in the rail) is measured. The first time, and on a resize, it is
// put in place without moving.
export function useSlidingMark(rail, value) {
  useLayoutEffect(() => {
    const el = rail.current, pill = el.firstElementChild;
    const parts = [pill, el.querySelector('[data-words]')].filter(Boolean);
    const place = () => slide(el, el.querySelector('[aria-selected=true],label:has(:checked)'));
    const jump = () => {
      for (const x of parts) x.style.transition = 'none';
      place();
      for (const x of parts) { x.getBoundingClientRect(); x.style.transition = ''; }
      el.dataset.placed = '';
    };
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
  // The pill leaves at once; what the tabs change is drawn right after, so a heavy panel can't hold the pill back
  function choose(next) {
    if (next === value) return;
    slide(rail.current, rail.current.querySelectorAll('[role=tab]')[tabs.findIndex(tab => tab.id === next)]);
    startTransition(() => onChange(next));
  }
  return <div ref={rail} className={t.rail} role="tablist" aria-label={label} {...keys}>
    <i className={t.pill} aria-hidden="true" />
    <Tabs tabs={tabs} value={value} onChange={choose} id={id} look={t.tab} />
    <Words list={tabs} className={t.words} look={t.word} />
  </div>;
}
