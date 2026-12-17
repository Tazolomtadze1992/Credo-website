'use client';

import { useEffect, useRef } from 'react';
import { createCalendarScene } from './book-calendar.mjs';
import { createCardAssembly } from './card-assembly.mjs';
import { createFaceScan } from './face-scan.mjs';
import { Check, useReducedMotion } from './shared';
import s from './steps-section.module.css';

/* Mounts a canvas scene. It plays from the start whenever `play` turns on and shows its
   finished frame otherwise (and always, under reduced motion). `held` freezes it. */
function useCanvasScene(create, play, held) {
  const canvas = useRef(null), scene = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    scene.current = create(canvas.current);
    return () => scene.current.destroy();
  }, [create]);
  useEffect(() => {
    if (play && !reduce) scene.current.play(); else scene.current.rest();
  }, [play, reduce]);
  useEffect(() => { scene.current.hold(held); }, [held]);
  return canvas;
}

function Scene({ create, play, held = false, after, children }) {
  const canvas = useCanvasScene(create, play, held);
  return <div data-play={play} data-held={held || undefined}>
    <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
    <p className={s.chip} style={{ '--after': after }}>{children}</p>
  </div>;
}

export const BookingScene = props => <Scene create={createCalendarScene} after="2.6s" {...props}><Check size={13} /> ვიდეოზარი დაჯავშნილია</Scene>;
export const FaceScene = props => <Scene create={createFaceScan} after="3.75s" {...props}><Check size={13} /> ვინაობა დადასტურებულია</Scene>;
export const CardScene = props => <Scene create={createCardAssembly} after="2.7s" {...props}><Check size={13} /><span className={s.chipMore}>ანგარიში გახსნილია ·</span> <span className={s.mono}>GE29 CD00 … 4567 89</span></Scene>;
