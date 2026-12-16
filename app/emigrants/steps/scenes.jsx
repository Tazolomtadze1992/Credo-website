'use client';

import { useEffect, useRef } from 'react';
import { createCalendarScene } from './book-calendar.mjs';
import { createCardAssembly } from './card-assembly.mjs';
import { createFaceScan } from './face-scan.mjs';
import { createJourney } from './journey.mjs';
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

export const BookingScene = props => <Scene create={createCalendarScene} after="2.6s" {...props}><Check size={13} /> ზარი დაჯავშნილია</Scene>;
export const FaceScene = props => <Scene create={createFaceScan} after="3.75s" {...props}><Check size={13} /> ვინაობა დადასტურებულია</Scene>;
export const CardScene = props => <Scene create={createCardAssembly} after="2.7s" {...props}><Check size={13} /><span className={s.chipMore}>ანგარიში გახსნილია ·</span> <span className={s.mono}>GE29 CD00 … 4567 89</span></Scene>;

/* A · all three steps on one canvas: the slot, the booking, the call and the card are one object. */
const ENDS = [
  ['2.8s', <>ზარი დაჯავშნილია</>],
  ['3.1s', <>ვინაობა დადასტურებულია</>],
  ['2.4s', <><span className={s.chipMore}>ანგარიში გახსნილია ·</span> <span className={s.mono}>GE29 CD00 … 4567 89</span></>],
];
export function Journey({ step, follows, held }) {
  const canvas = useRef(null), scene = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => { scene.current = createJourney(canvas.current); return () => scene.current.destroy(); }, []);
  useEffect(() => { if (reduce) scene.current.show(step); else scene.current.go(step, follows); }, [step, follows, reduce]);
  useEffect(() => { scene.current.hold(held); }, [held]);
  const [after, words] = ENDS[step];
  return <div className={s.scene} data-active="true" data-play="true" data-held={held || undefined}>
    <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
    <p key={step} className={s.chip} style={{ '--after': after }}><Check size={13} /> {words}</p>
  </div>;
}
