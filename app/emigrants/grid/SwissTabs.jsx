'use client';

// Only for the review on /promotions (promo-top.jsx): the real switch, or one of two other looks, 'title' and 'dash'. Once the
// offers page has settled, import components/Switch.jsx there and delete this file with its styles.
import { useLayoutEffect, useRef } from 'react';
import Switch, { Tabs, useTabKeys } from '../../../components/Switch';
import t from './swiss-tabs.module.css';

export default function SwissTabs({ design = 'pills', ...rest }) { return design === 'pills' ? <Switch {...rest} /> : <Words design={design} {...rest} />; }

function Words({ design, tabs, value, onChange, id, label }) {
  const { ref: rail, ...keys } = useTabKeys(tabs, value, onChange), mark = useRef(null);
  const measured = design === 'dash';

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
  }, [measured, value, rail]);

  return <div ref={rail} className={t.rail} data-design={design} role="tablist" aria-label={label} {...keys}>
    {measured && <i ref={mark} className={t.mark} aria-hidden="true" />}
    <Tabs tabs={tabs} value={value} onChange={onChange} id={id} look={t.tab} />
  </div>;
}
