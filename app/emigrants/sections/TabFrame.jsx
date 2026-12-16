'use client';

// A section in tabs: the switch, the picked tab's link beside it (under the panels on a phone), and the panels. When one panel
// is taller than another, the page below glides to its new place; with the arrow keys it jumps.
// `children` are the panels, each with role="tabpanel" and the id the switch points at.
import { useRef } from 'react';
import Switch from '../../../components/Switch';
import { useGlide } from './use-glide';
import t from './tab-frame.module.css';

export default function TabFrame({ tabs, value, onChange, id, label, link, className = '', children }) {
  const panels = useRef(null);
  const beforeSwitch = useGlide(panels, value);
  function choose(next, how) {
    if (next === value) return;
    if (!how?.keys) beforeSwitch();
    onChange(next);
  }
  return <div className={t.frame}>
    <Switch tabs={tabs} value={value} onChange={choose} id={id} label={label} />
    <div ref={panels} className={`${t.panels} ${className}`.trim()}>{children}</div>
    <div className={t.link}>{link}</div>
  </div>;
}
