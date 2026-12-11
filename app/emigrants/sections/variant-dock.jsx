'use client';

// Design-review switcher for a section, like the steps / products / rates ones: the choice lives in ?<name>=…
// and the bottom dock swaps to this section's options while it is on screen. Remove once a design is picked.
import { useEffect, useRef, useState } from 'react';
import s from '../steps/steps.module.css';

export function useVariant(name, variants, initial, fallback) {
  const resolve = id => variants.find(v => v.id === id) || variants.find(v => v.id === fallback) || variants[0];
  const [id, setId] = useState(resolve(initial).id);
  const [onScreen, setOnScreen] = useState(false);
  const area = useRef(null);
  useEffect(() => {
    const root = document.documentElement;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: '-35% 0px -35% 0px' });
    observer.observe(area.current);
    return () => { observer.disconnect(); if (root.dataset.dock === name) delete root.dataset.dock; };
  }, [name]);
  useEffect(() => {
    const root = document.documentElement;
    if (onScreen) root.dataset.dock = name;
    else if (root.dataset.dock === name) delete root.dataset.dock;
  }, [onScreen, name]);
  function choose(next) {
    setId(next);
    const url = new URL(window.location.href);
    url.searchParams.set(name, next);
    window.history.replaceState(null, '', url);
  }
  return { variant: resolve(id), choose, area, onScreen };
}

export function Dock({ name, label, variants, value, onChoose, visible }) {
  return <div className={`${s.switcher} ${s.sectionDock}`} data-dock-name={name} data-visible={visible} inert={!visible || undefined}>
    <div className={s.switchGroup} role="radiogroup" aria-label={`${label} — სექციის ვარიანტი`}>
      <span className={s.switcherLabel}>{label}</span>
      {variants.map(v => <button key={v.id} type="button" role="radio" aria-checked={v.id === value} onClick={() => onChoose(v.id)} title={v.label}>
        <b>{v.letter}</b><span>{v.label}</span>
      </button>)}
    </div>
  </div>;
}

// One wrapper for a whole section: renders the chosen design and the dock.
export default function SectionVariants({ name, label, variants, initial, fallback = 'grid' }) {
  const { variant, choose, area, onScreen } = useVariant(name, variants, initial, fallback);
  const { Component } = variant;
  return <>
    <div ref={area}><div key={variant.id}><Component /></div></div>
    <Dock name={name} label={label} variants={variants} value={variant.id} onChoose={choose} visible={onScreen} />
  </>;
}
