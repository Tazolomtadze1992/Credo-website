'use client';

// Five looks of one control, words with a line, tried in the Swiss grid design (DialKit, Swiss grid, Tabs). It stands by itself over a
// section's grid (TabFrame.jsx), and it is the same control where the booking form asks how to reach you (RadioLooks). The buttons
// and keys are SectionTabs.jsx's, and so is the mark that slides to the picked word; what the mark is, is in the styles.
// Once one is picked it becomes SectionTabs.jsx, and this file goes away with its styles.
import { useRef } from 'react';
import { useSlidingMark } from '../../../components/SectionTabs';
import { Tabs, useTabKeys } from '../../../components/Switch';
import t from './tab-looks.module.css';

export default function TabLooks({ look, tabs, value, onChange, id, label }) {
  const { ref: rail, ...keys } = useTabKeys(tabs, value, onChange);
  useSlidingMark(rail, value);
  return <div ref={rail} className={t.rail} data-look={look} style={{ '--n': tabs.length }} role="tablist" aria-label={label} {...keys}>
    <i className={t.mark} aria-hidden="true" />
    <Tabs tabs={tabs} value={value} onChange={onChange} id={id} look={t.tab} />
  </div>;
}

// An answer in a form, as Switch.jsx's RadioSwitch. The name of the question comes from the role="radiogroup" around it.
export function RadioLooks({ look, options, name, value, onChange }) {
  const rail = useRef(null);
  useSlidingMark(rail, value);
  return <div ref={rail} className={t.rail} data-look={look} style={{ '--n': options.length }}>
    <i className={t.mark} aria-hidden="true" />
    {options.map(o => <label key={o.id} className={t.tab}><input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} /><span>{o.label}</span></label>)}
  </div>;
}
