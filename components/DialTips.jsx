'use client';

// Review only: what each row of the DialKit panel changes, in Georgian, for the bank's people who try the page (21 Dec 2026).
// Used on /promotions and /emigrants, each with its own words: tips = { English name: text }. Two panels may have a row of
// the same name, so 'Section 4/Look' goes before 'Look'.
// DialKit has no tooltips of its own, so this one finds the row under the pointer by its English name. With a mouse it
// shows while the pointer is on the row; a finger's tap shows it for a few seconds. Beside the panel, or above it on a phone.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './dial-tips.css';

const ROW = '.dialkit-folder-header, .dialkit-panel-toolbar button, .dialkit-panel-section-toolbar button, .dialkit-select-row, .dialkit-labeled-control, .dialkit-slider-wrapper';
const headingOf = header => header?.querySelector('.dialkit-folder-header-top')?.getAttribute('aria-label') ?? header?.textContent.trim();

// The row's name: its label, or the English title DialKit gives a toolbar button (kept, and taken off so the browser's own
// tooltip does not show beside this one)
function nameOf(row) {
  if (row.matches('.dialkit-folder-header')) return headingOf(row);
  if (row.matches('button')) {
    if (row.title) { row.dataset.tip = row.title; row.removeAttribute('title'); }
    return row.dataset.tip ?? row.getAttribute('aria-label');
  }
  return row.querySelector('.dialkit-select-label, .dialkit-labeled-control-label, .dialkit-slider-label')?.textContent.trim();
}

// The panel the row is in, by its heading
const panelOf = row => headingOf(row.closest('.dialkit-folder-content')?.parentElement.querySelector('.dialkit-folder-header'));

export default function DialTips({ tips }) {
  const [tip, setTip] = useState(null);
  const timer = useRef(), box = useRef();
  // centred on its row, but never past the screen's top or bottom edge
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || el.style.bottom) return;
    const r = el.getBoundingClientRect(), shift = Math.min(0, innerHeight - 8 - r.bottom) || Math.max(0, 8 - r.top);
    if (shift) el.style.top = `${parseFloat(el.style.top) + shift}px`;
  }, [tip]);
  useEffect(() => {
    const show = (row, touch) => {
      const name = nameOf(row), text = tips[`${panelOf(row)}/${name}`] ?? tips[name];
      if (!text) return setTip(null);
      const r = row.getBoundingClientRect(), panel = row.closest('.dialkit-panel')?.getBoundingClientRect() ?? r;
      // beside the panel when there is room for the tip on its left, else just above the panel
      setTip(panel.left > 300
        ? { text, style: { right: innerWidth - panel.left + 12, top: r.top + r.height / 2, translate: '0 -50%' } }
        : { text, style: { left: panel.left, width: panel.width, bottom: innerHeight - panel.top + 8 } });
      clearTimeout(timer.current);
      if (touch) timer.current = setTimeout(() => setTip(null), 3500);
    };
    const over = e => {
      const row = e.target.closest?.(ROW);
      if (row) show(row, e.pointerType === 'touch'); else setTip(null);
    };
    const out = e => {
      if (e.pointerType === 'touch') return;
      const row = e.target.closest?.(ROW);
      if (row && !row.contains(e.relatedTarget)) setTip(null);
    };
    const focus = e => { const row = e.target.closest?.(ROW); if (row && e.target.matches(':focus-visible')) show(row); };
    const blur = () => setTip(null);
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerout', out);
    // first in line: /promotions stops these two for the panel further down (promo-dial.jsx)
    window.addEventListener('focusin', focus, true);
    window.addEventListener('focusout', blur, true);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerout', out);
      window.removeEventListener('focusin', focus, true);
      window.removeEventListener('focusout', blur, true);
    };
  }, [tips]);
  return tip && <div ref={box} className="dial-tip" role="tooltip" style={tip.style}>{tip.text}</div>;
}
