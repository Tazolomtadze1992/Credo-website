'use client';

// The three steps of becoming a customer: the animation and the steps that drive it (StepList). In the present design the
// picture is in a round frame with the steps under it. In the Swiss grid (DialKit, Swiss grid, Steps) the steps stand left of
// it, as on /expats: on a round gray plate or in the dashed frame with plus marks, as a stack, as short rows of which the
// picked one opens, or on a rail. Below a laptop's width the picture is on top again.
import { useState } from 'react';
import Button from '../../../components/Button';
import { PlayPause } from '../../../components/icons';
import BookCall, { VideoGuides } from '../sections/BookCall';
import { useLines, useStepsLook } from '../grid/lines';
import { useTheme } from '../grid/theme';
import { BookingScene, CardScene, FaceScene } from './scenes';
import { STEPS, useInView, useReducedMotion } from './shared';
import { createCubes } from '../../expats/video/cubes.mjs';
import { useScene } from '../../expats/video/shared';
import StepList from './StepList';
import g from '../grid/swiss-grid.module.css';
import s from './steps-section.module.css';

const SCENES = [BookingScene, FaceScene, CardScene];
// each look: in the dashed frame (else the plate), and how the steps stand
const LOOKS = {
  plate: { kind: 'stack' }, side: { frame: true, kind: 'stack' },
  open: { kind: 'open' }, openFrame: { frame: true, kind: 'open' }, rail: { kind: 'rail' },
  // as /expats and accessgrid.com: the scenes in a white window, slow wireframe cubes on the gray around it
  window: { kind: 'open', window: true },
};

export default function Steps({ heading }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const lines = useLines(), look = LOOKS[useStepsLook()], theme = useTheme();
  const plate = look && !look.frame, dashed = lines && !plate;
  const reduce = useReducedMotion();
  const [ref, inView] = useInView();
  const list = <StepList kind={look ? look.kind : 'row'} active={active} running={!paused && inView} still={reduce} onEnd={() => setActive(i => (i + 1) % STEPS.length)} onPick={i => { setActive(i); setPaused(false); }} />;
  const scenes = SCENES.map((Scene, i) => <div key={theme + i} className={s.scene} data-active={i === active} aria-hidden={i !== active}><Scene play={i === active} held={paused || !inView} /></div>);
  const stage = <div className={g.room} data-line-ends>
    <div className={s.stage} data-dashed={dashed || undefined} data-side={look ? true : undefined} data-plate={plate || undefined} data-window={look?.window || undefined} ref={ref}>
      {dashed && <div className={s.dashes} aria-hidden="true" />}
      {look?.window ? <>
        <Cubes run={!paused && inView} still={reduce} />
        <div className={s.window}>{scenes}</div>
      </> : scenes}
      {!reduce && <button type="button" className={s.pause} onClick={() => setPaused(p => !p)}>
        <PlayPause paused={paused} />
        {paused ? 'გაგრძელება' : 'პაუზა'}
      </button>}
    </div>
  </div>;
  // Beside the picture, as on /expats and accessgrid.com, one column holds the whole story from the picture's top to its foot:
  // the title, the steps, the two ways to start (book a call now in its window, or ask for one in the form below) and the
  // three short guides. On a phone the picture comes right after the title.
  if (look) return <div className={s.side} data-kind={look.kind}><div className={s.left}>
    {heading}
    {list}
    <div className={s.ctas}><BookCall /><Button variant="secondary" href="#booking">მოითხოვე ვიდეოზარი</Button></div>
    <VideoGuides className={s.videos} />
  </div>{stage}</div>;
  return <>{heading}{stage}{list}</>;
}

// The cubes from /expats (accessgrid.com's backdrop), drawn on their own canvas behind the window; still when motion is reduced
function Cubes({ run, still }) {
  const ref = useScene(createCubes, 0, run, still);
  return <canvas ref={ref} className={s.cubes} aria-hidden="true" />;
}
