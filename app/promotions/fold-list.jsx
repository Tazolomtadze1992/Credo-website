'use client';

// A long list of filter options (cities, categories): the first five and anything already picked, then
// "მეტის ჩვენება (n)". What is picked is never hidden, and no row moves or leaves while it is being ticked:
// the list is only sorted out again when it folds. Rows stand one under another; with `chips` (a class) they wrap in lines.
import { useId, useLayoutEffect, useRef, useState } from 'react';
import f from './fold-list.module.css';

const FEW = 5;

export default function FoldList({ items, picked, children, className = '', chips }) {
  const [open, setOpen] = useState(false);
  const picks = () => items.filter(picked).map(o => o.v);
  const [kept, setKept] = useState(picks);
  const id = useId(), button = useRef(null), folded = useRef(false);

  // Folding takes the rows above the button away: keep the button, and the focus on it, in view.
  useLayoutEffect(() => {
    if (folded.current) button.current?.scrollIntoView({ block: 'nearest' });
    folded.current = false;
  }, [open]);

  const group = rows => (chips ? <div className={chips}>{rows}</div> : rows);
  // One extra row is not worth a button.
  if (items.length <= FEW + 1) return group(items.map(children));
  const first = items.filter((o, i) => i < FEW || kept.includes(o.v) || (!open && picked(o)));
  const rest = items.filter(o => !first.includes(o));
  const toggle = () => {
    if (open) { setKept(picks()); folded.current = true; }
    setOpen(!open);
  };
  return <>
    {group(first.map(children))}
    {rest.length > 0 && <>
      <div id={id} className={f.rest} data-open={open || undefined} inert={!open}><div className={f.inner}>{group(rest.map(children))}</div></div>
      <button ref={button} type="button" className={`${f.more} ${className}`} aria-expanded={open} aria-controls={id} onClick={toggle}>
        {open ? 'ნაკლების ჩვენება' : `მეტის ჩვენება (${rest.length})`}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </>}
  </>;
}
