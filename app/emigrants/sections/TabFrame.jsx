'use client';

// A section in tabs: the tabs, the picked tab's link beside it (under the panels on a phone), and the panels. When one panel
// is taller than another, the page below glides to its new place; with the arrow keys it jumps.
// `long`: more tabs than a phone is wide; the row slides sideways to the page's edges and brings the picked tab to its middle.
// `children` are the panels, each with role="tabpanel" and the id its tab points at.
import { useRef } from 'react';
import SectionTabs from '../../../components/SectionTabs';
import { useTabsLook } from '../grid/lines';
import TabLooks from './TabLooks';
import { useCentred, useGlide } from './use-glide';
import t from './tab-frame.module.css';

export default function TabFrame({ tabs, value, onChange, id, label, link, long, className = '', children }) {
  const panels = useRef(null), look = useTabsLook(), Rail = look ? TabLooks : SectionTabs;
  const beforeSwitch = useGlide(panels, value), row = useRef(null);
  useCentred(row, value);
  const rail = <Rail key={look} look={look} tabs={tabs} value={value} onChange={choose} id={id} label={label} />;
  function choose(next, how) {
    if (next === value) return;
    if (!how?.keys) beforeSwitch();
    onChange(next);
  }
  return <div className={t.frame} data-tabs={look ?? undefined}>
    {long ? <div ref={row} className={t.long}>{rail}</div> : rail}
    <div ref={panels} className={`${t.panels} ${className}`.trim()}>{children}</div>
    <div className={t.link}>{link}</div>
  </div>;
}
