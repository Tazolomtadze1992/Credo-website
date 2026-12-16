'use client';

import { useEffect, useRef } from 'react';
import f from './booking.module.css';

/* The Credo mark in particles beside the form: the live piece from the portfolio
   case study, same dots and colours, without its tinted ground. It gathers once, when
   half of it is in view, and stays (loop 0: the portfolio's leave-and-return every 20s
   was not wanted here). It opens under the cursor, ripples on a click, and five quick
   clicks blow it apart and it builds itself again. The code and three.js load
   only when it comes near the screen, so phones, where it is hidden, never load
   them. Reduced motion: the still mark. */
export default function Emblem() {
  const root = useRef(null), canvas = useRef(null);
  useEffect(() => {
    let disposed = false, engine;
    const near = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      near.disconnect();
      import('./emblem-renderer.mjs').then(({ createCredoFamilyEven }) => {
        if (disposed) return;
        engine = createCredoFamilyEven({
          root: root.current, canvas: canvas.current, bare: true,
          forceStatic: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          loop: 0, density: 2, dots: 'airy', outline: false, float: 1.5, gather: 'crisp',
          lens: { radius: .3, push: .15 }, boom: { style: 'big', power: 1.4 },
        });
      });
    }, { rootMargin: '600px 0px' });
    near.observe(root.current);
    return () => { disposed = true; near.disconnect(); engine?.dispose(); };
  }, []);
  return <div className={f.emblem} ref={root} aria-hidden="true"><canvas className={f.dots} ref={canvas} /></div>;
}
