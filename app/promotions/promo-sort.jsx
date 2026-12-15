'use client';

// დალაგება: the order of the list, in the page's own menu instead of the system select. Inside are native radio
// buttons, so the arrow keys (they re-sort as they move) and screen readers work as the browser does it.
// A click picks and closes; Enter, Space and Escape close; leaving the menu closes it.
import { useId, useLayoutEffect, useRef, useState } from 'react';
import p from './promo-sort.module.css';

export default function PromoSort({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  // Opened or closed from the keyboard: no motion.
  const [keys, setKeys] = useState(false);
  const id = useId(), trigger = useRef(null), panel = useRef(null);
  const label = options.find(([v]) => v === value)?.[1];

  useLayoutEffect(() => {
    if (open) panel.current.querySelector('input:checked')?.focus({ preventScroll: true });
  }, [open]);

  const show = byKeys => { setKeys(byKeys); setOpen(true); };
  const close = byKeys => { setKeys(byKeys); setOpen(false); trigger.current.focus({ preventScroll: true }); };

  return <div className={p.sort} onBlur={e => { if (open && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
    <button ref={trigger} type="button" className={p.trigger} aria-expanded={open} aria-controls={id}
      // Keeps the focus inside while the menu is open, so this click closes it instead of reopening it.
      onMouseDown={e => { if (open) e.preventDefault(); }}
      onClick={e => (open ? close(e.detail === 0) : show(e.detail === 0))}
      onKeyDown={e => { if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); show(true); } }}>
      <span className={p.label}>დალაგება:</span> <span className={p.value}>{label}</span>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
    <div ref={panel} id={id} className={p.panel} role="radiogroup" aria-label="დალაგება" data-open={open || undefined} data-keys={keys || undefined} inert={!open}
      onMouseDown={e => e.preventDefault()}
      onKeyDown={e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); close(true); } }}>
      {options.map(([v, text]) => <label key={v} className={p.option}
        onClick={e => { if (e.detail > 0) { e.preventDefault(); onChange(v); close(false); } }}>
        <input type="radio" name={id} checked={v === value} onChange={() => onChange(v)} />
        <span>{text}</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.5 8.4 3 3 6-6.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </label>)}
    </div>
  </div>;
}
