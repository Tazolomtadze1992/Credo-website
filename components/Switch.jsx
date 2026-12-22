'use client';

// A gray track with a white pill on the picked word, 44 high like the buttons and fields beside it. Two kinds, one look:
//   <Switch tabs={[{ id, label }]} value onChange id label />          tabs in a row with buttons (/promotions)
//   <RadioSwitch options={[{ id, label }]} name value onChange />       an answer in a form
// The tabs over a section are smaller: SectionTabs.jsx. The pill slides by index, so nothing is measured.
// The dark words are a second row, cut to the pill's shape: a letter turns dark exactly where the pill's edge passes.
import { useRef } from 'react';
import s from './Switch.module.css';

const place = (list, value) => ({ '--n': list.length, '--i': list.findIndex(x => x.id === value) });

export const Words = ({ list, className, look }) => <span className={className} data-words aria-hidden="true">{list.map(x => <span key={x.id} className={look}>{x.label}</span>)}</span>;

// Arrow keys, Home and End on a row of tabs. With the keys everything jumps: nothing to wait for.
export function useTabKeys(tabs, value, onChange) {
  const rail = useRef(null);
  function onKeyDown(e) {
    const at = tabs.findIndex(tab => tab.id === value), step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : step ? (at + step + tabs.length) % tabs.length : -1;
    if (next < 0) return;
    e.preventDefault();
    rail.current.dataset.keys = '';
    onChange(tabs[next].id, { keys: true });
    rail.current.querySelectorAll('[role=tab]')[next].focus();
  }
  return { ref: rail, onKeyDown, onPointerDown: () => { delete rail.current.dataset.keys; } };
}

// `look`: the class of one tab. The panel's id is `${id}-${tab.panel ?? tab.id}-panel`; two tabs may share a panel.
export const Tabs = ({ tabs, value, onChange, id, look }) => tabs.map(tab => <button key={tab.id} type="button" role="tab" id={`${id}-${tab.id}`} aria-selected={tab.id === value} tabIndex={tab.id === value ? 0 : -1} className={look}
  aria-controls={`${id}-${tab.panel ?? tab.id}-panel`} onClick={() => onChange(tab.id)}>{tab.label}</button>);

export default function Switch({ tabs, value, onChange, id, label }) {
  const keys = useTabKeys(tabs, value, onChange);
  return <div className={s.switch} style={place(tabs, value)} role="tablist" aria-label={label} {...keys}>
    <i className={s.thumb} aria-hidden="true" />
    <Tabs tabs={tabs} value={value} onChange={onChange} id={id} look={s.tab} />
    <Words list={tabs} className={s.words} look={s.word} />
  </div>;
}

// The name of the question comes from the role="radiogroup" around it
// `wide`: as wide as the place it stands in. An option with `off` can't be picked now.
export function RadioSwitch({ options, name, value, onChange, wide }) {
  return <div className={`${s.switch} ${s.radios}`} data-wide={wide || undefined} style={place(options, value)}>
    <i className={s.thumb} aria-hidden="true" />
    {options.map(o => <label key={o.id} className={s.tab}><input type="radio" name={name} value={o.id} disabled={o.off} checked={value === o.id} onChange={() => onChange(o.id)} /><span>{o.label}</span></label>)}
    <Words list={options} className={s.words} look={s.word} />
  </div>;
}
