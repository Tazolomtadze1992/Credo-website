'use client';

// Draws the space inside a cell over the cell itself, measured from the page: its padding and the gaps between its parts.
import { useEffect, useRef, useState } from 'react';
import d from './design-system.module.css';

export default function Measured({ on, children }) {
  const box = useRef(null);
  const [bands, setBands] = useState([]);
  useEffect(() => {
    if (!on) return;
    const measure = () => {
      const cell = box.current.querySelector('li > *');
      const home = box.current.getBoundingClientRect(), outer = cell.getBoundingClientRect(), css = getComputedStyle(cell);
      const pad = { left: parseFloat(css.paddingLeft), right: parseFloat(css.paddingRight), top: parseFloat(css.paddingTop), bottom: parseFloat(css.paddingBottom) };
      const x = outer.left - home.left, y = outer.top - home.top;
      // what takes up room: not the corner marks or hidden labels, and on phones the children of groups that have no box
      const solid = el => { const { display, position } = getComputedStyle(el); return position === 'absolute' || display === 'none' ? [] : display === 'contents' ? [...el.children].flatMap(solid) : [el.getBoundingClientRect()]; };
      const parts = [...cell.children].flatMap(solid).sort((a, b) => a.top - b.top);
      const gaps = [];
      let bottom = parts[0].bottom;
      for (const r of parts) { if (r.top > bottom) gaps.push({ top: bottom - home.top, height: r.top - bottom }); bottom = Math.max(bottom, r.bottom); }
      const inner = { left: x + pad.left, width: outer.width - pad.left - pad.right };
      setBands([
        { left: x, top: y, width: outer.width, height: pad.top, value: pad.top },
        { left: x, top: y + outer.height - pad.bottom, width: outer.width, height: pad.bottom, value: pad.bottom },
        { left: x, top: y + pad.top, width: pad.left, height: outer.height - pad.top - pad.bottom, value: pad.left },
        ...gaps.map(g => ({ ...inner, ...g, value: Math.round(g.height) })),
      ].filter(band => band.value >= 2));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [on]);
  return <div ref={box} className={d.measured}>
    {children}
    {on && <div aria-hidden="true">{bands.map((b, i) => <span key={i} className={d.band} style={{ left: b.left, top: b.top, width: b.width, height: b.height }}><b>{b.value}</b></span>)}</div>}
  </div>;
}
