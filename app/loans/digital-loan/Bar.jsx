'use client';

// A thick bar you drag, after "Cost calculator" in recreating-things (ElevenLabs): it follows the pointer exactly, a press anywhere
// moves it there, and the number rides on its end and hops inside once there is room. Under it is a real range input, so the
// keys and screen readers work as always. `steps`: the values it can take, evenly spread along the bar. `small`: for the bar at the bottom of
// the page, as high as a button and without the name over it.
import { useRef, useState } from 'react';
import s from './bar.module.css';

const END = 24; // the bar's own end is never thinner than this, so there is always something to hold

export default function Bar({ label, steps, value, onChange, format, small }) {
  const [held, setHeld] = useState(null); // while dragging: exactly where the pointer is, 0 to 1
  const input = useRef(null), last = steps.length - 1;
  const i = steps.reduce((best, v, at) => (Math.abs(v - value) < Math.abs(steps[best] - value) ? at : best), 0);
  const at = held ?? i / last;
  const follow = e => {
    const box = e.currentTarget.getBoundingClientRect();
    const next = Math.min(1, Math.max(0, (e.clientX - box.left - END / 2) / (box.width - END)));
    setHeld(next);
    onChange(steps[Math.round(next * last)]);
  };
  const drop = () => setHeld(null);
  return <label className={s.field} data-small={small || undefined}>
    <span className={s.label}>{label}</span>
    <span className={s.track} style={{ '--at': at, '--end': `${END}px` }}
      onPointerDown={e => {
        if (e.button) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.dataset.pointer = ''; // no ring until a key is used
        input.current.focus({ preventScroll: true });
        follow(e);
      }}
      onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) follow(e); }}
      onPointerUp={drop} onPointerCancel={drop}
      onKeyDown={e => { delete e.currentTarget.dataset.pointer; }} onBlur={e => { delete e.currentTarget.dataset.pointer; }}>
      <input ref={input} type="range" min={0} max={last} step={1} value={i} aria-valuetext={format(steps[i])} onChange={e => onChange(steps[+e.target.value])} />
      <span className={s.bar} aria-hidden="true"><b data-inside={at >= (small ? 0.45 : 0.5) || undefined}>{format(steps[i])}</b></span>
    </span>
  </label>;
}
