'use client';

// Review: the calmer picture, after /expats. One white window that stays where it is, dashed cubes drifting behind it, and the
// same three moments as the big pictures, smaller: a time is picked, the head is scanned, the card is there.
// Each panel ends on the same line. At rest, and with reduced motion, the panels show how they end.
import { useEffect, useRef, useState } from 'react';
import { drawCubes, placeCubes } from '../../expats/video/cubes.mjs';
import { HOURS, PICK, nextWeek } from './book-calendar.mjs';
import { FLAGS, createCanvasStage } from './canvas-stage.mjs';
import { GRID } from './card-assembly.mjs';
import { createFaceScan } from './face-scan.mjs';
import { Check, useReducedMotion } from './shared';
import w from './small-window.module.css';

// clear of the window in the middle and the pause button at the top right
const CUBES = placeCubes([[.1, .17], [.93, .3], [.13, .84], [.9, .8], [.4, .03], [.64, .98], [.04, .5]]);
const createBackdrop = canvas => createCanvasStage(canvas, (ctx, state) => drawCubes(ctx, state, CUBES));

function Canvas({ create, play, held, className }) {
  const canvas = useRef(null), scene = useRef(null);
  useEffect(() => { scene.current = create(canvas.current); return () => scene.current.destroy(); }, [create]);
  useEffect(() => { if (play) scene.current.play(); else scene.current.rest(); }, [play]);
  useEffect(() => { scene.current.hold(held); }, [held]);
  return <canvas ref={canvas} className={className} />;
}

const Result = ({ children }) => <p className={w.result}><Check size={14} />{children}</p>;

function Book() {
  const [week, setWeek] = useState(null); // after mount: the server's week may be another one
  useEffect(() => setWeek(nextWeek()), []);
  return <>
    <p className={w.title}>აირჩიე დღე და საათი</p>
    <ul className={w.days}>{week?.days.map((d, i) => <li key={d.name} data-pick={i === PICK.col || undefined}><span>{d.name}</span>{d.date}</li>)}</ul>
    <ul className={w.hours}>{HOURS.map((h, i) => <li key={h} data-pick={i === PICK.row || undefined}>{h}</li>)}</ul>
    <p className={w.places}>{week && [[FLAGS.gr, 'ათენი', week.here], [FLAGS.ge, 'თბილისი', week.there]].map(([flag, city, time]) => <span key={city}><img src={flag} alt="" width="16" height="11" />{city} <b>{time}</b></span>)}</p>
    <div className={w.press}><span>დაჯავშნე ზარი</span><Result>ზარი დაჯავშნილია</Result></div>
  </>;
}

function Verify({ play, held }) {
  return <>
    <Canvas create={createFaceScan} play={play} held={held} className={w.head} />
    <Result>ვინაობა დადასტურებულია</Result>
  </>;
}

const WHITE = GRID.flat().filter(l => l.white);
function Card() {
  return <svg className={w.card} viewBox="0 0 1000 630">
    <defs><linearGradient id="steps-card" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stopColor="#e25a43" /><stop offset=".55" stopColor="#dc4838" /><stop offset="1" stopColor="#d43a2f" /></linearGradient></defs>
    <rect width="1000" height="630" rx="45" fill="url(#steps-card)" />
    {GRID.map((row, y) => row.map((l, x) => <text key={`${x}-${y}`} x={96 + x * 115.5} y={76 + y * 96.4} data-white={l.white || undefined} style={l.white ? { '--i': WHITE.indexOf(l) } : undefined}>{l.glyph}</text>))}
    <circle cx="885" cy="504" r="42" fill="#fff" opacity=".62" /><circle cx="835" cy="504" r="42" fill="#fff" opacity=".96" />
  </svg>;
}

const Open = () => <>
  <Card />
  <p className={w.number}>ანგარიშის ნომერი <b>GE29 CD00 … 4567 89</b></p>
  <Result>ანგარიში გახსნილია</Result>
</>;

const PANELS = [['book', Book], ['verify', Verify], ['open', Open]];

export default function SmallWindow({ active, held }) {
  const reduce = useReducedMotion();
  return <div className={w.room} data-held={held || undefined} aria-hidden="true">
    <Canvas create={createBackdrop} play={!reduce} held={held} className={w.cubes} />
    <div className={w.window}>
      {PANELS.map(([id, Panel], i) => <div key={id} className={w.panel} data-panel={id} data-active={i === active} data-play={(i === active && !reduce) || undefined}><Panel play={i === active && !reduce} held={held} /></div>)}
    </div>
  </div>;
}
