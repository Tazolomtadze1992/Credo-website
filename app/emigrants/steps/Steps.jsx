'use client';

// The three steps of becoming a customer: the animation in a dashed frame, and the steps that drive it (StepList).
import { useState } from 'react';
import { useReview } from '../grid/review';
import { BookingScene, CardScene, FaceScene, Journey } from './scenes';
import { STEPS, useInView, useReducedMotion } from './shared';
import SmallWindow from './SmallWindow';
import StepList from './StepList';
import StepsBefore from './StepsBefore';
import s from './steps-section.module.css';
import c from './steps-container.module.css';

const SCENES = [BookingScene, FaceScene, CardScene];

// `heading` comes in from the page, because in one look (list) it stands in the steps' own column.
export default function Steps({ heading }) {
  const { steps, look, container, background } = useReview();
  return steps === 'before' ? <>{heading}<StepsBefore /></> : <StepsNow key={`${steps}-${look}`} one={steps === 'one'} look={look} container={container} background={background} heading={heading} />;
}

function StepsNow({ one, look, container, background, heading }) {
  // follows: the timer led here, so the picture can go on from the step before
  const [{ active, follows }, setStep] = useState({ active: 0, follows: false });
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const [ref, inView] = useInView();
  const next = () => setStep(s => ({ active: (s.active + 1) % STEPS.length, follows: true }));
  // the small window keeps its box (its cubes end at the edges); mirrored needs the steps beside the picture
  const small = look === 'window', stands = small ? 'box' : container, layout = small || stands === 'mirror' ? 'list' : look;
  return <div className={`${s.section} ${c.section}`} data-look={layout} data-small={small || undefined} data-container={stands} data-background={background}>
    <div className={s.intro}>{heading}</div>
    <div className={`${s.stage} ${c.stage}`} data-ui="stage" ref={ref}>
      {!small && <div className={`${s.lines} ${c.lines}`} data-ui="lines" aria-hidden="true" />}
      {small ? <SmallWindow active={active} held={paused || !inView} /> : one ? <Journey step={active} follows={follows} held={paused || !inView} /> : SCENES.map((Scene, i) => <div key={i} className={s.scene} data-active={i === active} aria-hidden={i !== active}><Scene play={i === active} held={paused || !inView} /></div>)}
      {!reduce && <button type="button" data-ui="pause" className={`${s.pause} ${c.pause}`} onClick={() => setPaused(p => !p)}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d={paused ? 'M2.500 1.500v9l8-4.500z' : 'M2.500 1.500h2.500v9H2.500zM7 1.500h2.500v9H7z'} /></svg>
        {paused ? 'გაგრძელება' : 'პაუზა'}
      </button>}
    </div>
    <StepList look={layout} active={active} running={!paused && inView} still={reduce} onEnd={next} onPick={i => { if (i !== active) setStep({ active: i, follows: false }); setPaused(false); }} />
  </div>;
}
