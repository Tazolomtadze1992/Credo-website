'use client';

import { DialRoot, useDialKit } from 'dialkit';
import 'dialkit/styles.css';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import BookingPanel from './BookingPanel';
import ColourPanel from './ColourPanel';
import TypePanel from './TypePanel';
import { GRIDS, LOANS, OFFERS, STEPS, STEP_CONTAINERS, STEP_GRAYS, STEP_LOOKS, getReview, setReview, useReview } from './review';

export default function ReviewPanel() {
  const [initial] = useState(getReview);
  const picked = useDialKit('Emigrants grid', {
    steps: { type: 'select', options: STEPS, default: initial.steps },
    look: { type: 'select', options: STEP_LOOKS, default: initial.look },
    container: { type: 'select', options: STEP_CONTAINERS, default: initial.container },
    // the gray behind the steps' picture, not the page: that one is in the Colour panel
    stepBackground: { type: 'select', options: STEP_GRAYS, default: initial.background },
    offers: { type: 'select', options: OFFERS, default: initial.offers },
    loans: { type: 'select', options: LOANS, default: initial.loans },
    grid: { type: 'select', options: GRIDS, default: initial.grid },
    speed: [280, 0, 800, 10],
  }, { id: 'emigrants-grid' });
  const review = useReview();

  // Designs differ in height: hold the section being looked at where it is on screen.
  const held = useRef(null);
  useEffect(() => {
    const middle = window.innerHeight / 2;
    const el = [...document.querySelectorAll('[data-grid-section]')].find(s => { const r = s.getBoundingClientRect(); return r.top < middle && r.bottom > 0; });
    held.current = el ? { el, top: el.getBoundingClientRect().top } : null;
    setReview({ steps: picked.steps, look: picked.look, container: picked.container, background: picked.stepBackground, offers: picked.offers, loans: picked.loans, grid: picked.grid });
  }, [picked.steps, picked.look, picked.container, picked.stepBackground, picked.offers, picked.loans, picked.grid]);
  useLayoutEffect(() => {
    if (!held.current) return;
    window.scrollBy({ top: held.current.el.getBoundingClientRect().top - held.current.top, behavior: 'instant' });
    held.current = null;
  }, [review]);

  useEffect(() => { document.documentElement.style.setProperty('--tabs-ms', `${picked.speed}ms`); }, [picked.speed]);

  return <>
    <BookingPanel />
    <ColourPanel />
    <TypePanel />
    <DialRoot position="bottom-right" theme="light" defaultOpen={false} productionEnabled />
  </>;
}
