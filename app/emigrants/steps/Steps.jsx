'use client';

// The three steps of becoming a customer: the animation in a round frame, and the steps that drive it (StepList).
import { useState } from 'react';
import { BookingScene, CardScene, FaceScene } from './scenes';
import { STEPS, useInView, useReducedMotion } from './shared';
import StepList from './StepList';
import s from './steps-section.module.css';

const SCENES = [BookingScene, FaceScene, CardScene];

export default function Steps() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const [ref, inView] = useInView();
  return <>
    <div className={s.stage} ref={ref}>
      {SCENES.map((Scene, i) => <div key={i} className={s.scene} data-active={i === active} aria-hidden={i !== active}><Scene play={i === active} held={paused || !inView} /></div>)}
      {!reduce && <button type="button" className={s.pause} onClick={() => setPaused(p => !p)}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d={paused ? 'M2.500 1.500v9l8-4.500z' : 'M2.500 1.500h2.500v9H2.500zM7 1.500h2.500v9H7z'} /></svg>
        {paused ? 'გაგრძელება' : 'პაუზა'}
      </button>}
    </div>
    <StepList active={active} running={!paused && inView} still={reduce} onEnd={() => setActive(i => (i + 1) % STEPS.length)} onPick={i => { setActive(i); setPaused(false); }} />
  </>;
}
