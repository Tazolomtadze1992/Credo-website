'use client';

// Any income counts: five ways to say it, to compare in DialKit (23 Dec 2026). Once one is picked, the rest goes away.
//   photos  four people, four incomes, all seen at once
//   words   type alone: one word after another "counts"
//   lines   four incomes on dashed lines, all to the same place. A stroke runs from each in turn
//   open    four photos in a row, the pointed one opens and tells the rest
//   rows    one photo and four real-looking incomes, ticked off one by one
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import SectionHeading from '../../../components/SectionHeading';
import { useInView, useReducedMotion } from '../../emigrants/steps/shared';
import { Apply } from './Calculator';
import { counts, incomeTitle, incomes, words } from './digital-data.mjs';
import { Cells, Marks, Photo, Section } from './parts';
import s from './income.module.css';

const EMBLEM = '/assets/savings/credo-emblem-v5.svg';
const Tick = () => <svg className={s.tick} viewBox="0 0 24 24" aria-hidden="true"><path d="m7.500 12.300 3 3 6-6.300" pathLength="1" /></svg>;

// Which of `n` is on. It moves by itself every `ms` while in view, until someone picks; with reduced motion only when picked.
function useTurns(n, ms) {
  const [ref, inView] = useInView(), still = useReducedMotion();
  const [{ on, was }, setNow] = useState({ on: 0, was: null }), [picked, setPicked] = useState(false), [held, setHeld] = useState(false);
  const running = inView && !still && !picked && !held;
  const go = next => setNow(now => (now.on === next ? now : { on: next, was: now.on }));
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setNow(now => ({ on: (now.on + 1) % n, was: now.on })), ms);
    return () => clearTimeout(timer);
  }, [running, on, n, ms]);
  const hold = { onPointerEnter: e => { if (e.pointerType === 'mouse') setHeld(true); }, onPointerLeave: () => setHeld(false) };
  return { ref, on, was, running, still, hold, pick: i => { go(i); setPicked(true); } };
}

const Photos = () => <Section title={incomeTitle}><Cells n={4} className={s.photos}>{incomes.map(x => <li key={x.name}>
  <div className={s.shot}><Photo photo={x.photo} wide={640} sizes="(max-width:640px) 70vw, (max-width:1079px) 46vw, 290px" /><span className={s.pill}>{x.short}</span></div>
  <h3>{x.name}</h3><Marks />
</li>)}</Cells></Section>;

function Words() {
  const { ref, on, was, still, hold, pick } = useTurns(words.length, 1900);
  return <Section title={incomeTitle}><div className={s.words} ref={ref}>
    <p className={s.huge} aria-hidden="true"><span className={s.roll}>
      {was !== null && !still && <span key={`${was}-out`} className={s.out}>{words[was]}</span>}
      <span key={on} className={was === null || still ? undefined : s.in}>{words[on]}</span>
    </span><span className={s.counts}>{counts}</span></p>
    <ul aria-label={counts} {...hold}>{words.map((w, i) => <li key={w}><button type="button" aria-pressed={i === on} onClick={() => pick(i)}>{w}</button></li>)}</ul>
  </div></Section>;
}

// The lines are drawn to the size they have on the page, so dashes and strokes never stretch
function Lines() {
  const { ref, on, still, running } = useTurns(incomes.length, 2000);
  const map = useRef(null), [paths, setPaths] = useState([]);
  useLayoutEffect(() => {
    const draw = () => {
      const box = map.current.getBoundingClientRect(), at = el => { const r = el.getBoundingClientRect(); return { l: r.left - box.left, r: r.right - box.left, y: (r.top + r.bottom) / 2 - box.top, t: r.top - box.top, b: r.bottom - box.top, x: (r.left + r.right) / 2 - box.left }; };
      const hub = at(map.current.querySelector('[data-hub]')), from = [...map.current.querySelectorAll('[data-from]')].map(at);
      const beside = hub.l > from[0].r + 60;
      setPaths(from.map((f, i) => {
        if (!beside) return `M${f.x} ${f.b + 6}V${(from[i + 1]?.t ?? hub.t) - 6}`; // one under another: straight down to the next
        const start = at(map.current.querySelectorAll('[data-end]')[i]).r + 20, end = hub.l - 8, turn = (start + end) / 2, y = hub.y + (i - 1.5) * 10;
        return `M${start} ${f.y}C${turn} ${f.y} ${turn} ${y} ${end} ${y}`;
      }));
    };
    const watch = new ResizeObserver(draw);
    watch.observe(map.current);
    return () => watch.disconnect();
  }, []);
  return <Section title={incomeTitle}><div ref={ref}><div className={s.map} ref={map} data-still={still || undefined}>
    <svg className={s.wires} aria-hidden="true">
      {paths.map((d, i) => <path key={i} d={d} />)}
      {!still && paths[on] && <path key={`run-${on}`} className={s.run} d={paths[on]} pathLength="1" style={{ animationPlayState: running ? 'running' : 'paused' }} />}
    </svg>
    <ul>{incomes.map((x, i) => <li key={x.name} data-on={i === on || undefined}><span className={s.face} data-from><Photo photo={x.photo} wide={160} sizes="72px" /></span><div><h3><span data-end>{x.name}</span></h3><p>{x.short}</p></div></li>)}</ul>
    <div className={s.goal}><span className={s.hub} data-hub><img src={EMBLEM} width="48" height="48" alt="" />{!still && <i key={on} className={s.ring} style={{ animationPlayState: running ? 'running' : 'paused' }} />}</span><p>ყველა {counts}</p></div>
  </div></div></Section>;
}

function Open() {
  const [open, setOpen] = useState(0), timer = useRef(), id = useId();
  useEffect(() => () => clearTimeout(timer.current), []);
  // A pointer that only passes by opens nothing
  const point = i => e => { if (e.pointerType !== 'mouse') return; clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(i), 90); };
  return <Section title={incomeTitle} aside={<Apply className={s.apply} />}><ul className={s.open} onPointerLeave={() => clearTimeout(timer.current)}>{incomes.map((x, i) => <li key={x.name} data-open={i === open || undefined} style={{ '--across': x.person[0], '--down': x.person[1] }} onPointerEnter={point(i)}>
    <Photo photo={x.photo} wide={1000} sizes="(max-width:860px) 94vw, 660px" />
    <button type="button" aria-expanded={i === open} aria-controls={`${id}-${i}`} onClick={() => setOpen(i)}><h3>{x.name}</h3></button>
    <div className={s.plate} aria-hidden="true"><b>{x.name}</b><div className={s.more}><div><p>{x.text}</p></div></div></div>
    <p id={`${id}-${i}`} className={s.told} hidden={i !== open}>{x.text}</p>
  </li>)}</ul>
    {/* On a small screen nothing opens: a row to swipe, every card tells all it has */}
    <ul className={s.swipe} tabIndex={0} aria-label={incomeTitle}>{incomes.map(x => <li key={x.name}>
      <Photo photo={x.photo} wide={640} sizes="300px" /><div><h3>{x.name}</h3><p>{x.text}</p></div>
    </li>)}</ul>
  </Section>;
}

// They come in once, each with its tick, and stay. After that the pointed row shows its photo.
function Rows() {
  const [ref, inView] = useInView(), still = useReducedMotion(), id = useId();
  const [done, setDone] = useState(0), [on, setOn] = useState(0), all = still || done === incomes.length;
  useEffect(() => {
    if (!inView || all) return;
    const timer = setTimeout(() => { setOn(done); setDone(done + 1); }, done ? 900 : 400);
    return () => clearTimeout(timer);
  }, [inView, all, done]);
  const pick = i => { setDone(incomes.length); setOn(i); };
  return <section className={s.section} aria-labelledby={id}><div className={s.rows} ref={ref}>
    <div className={s.stage}>{incomes.map((x, i) => <Photo key={x.name} photo={x.photo} wide={1000} sizes="(max-width:860px) 94vw, 610px" className={i === on ? s.shown : ''} />)}<Marks /></div>
    <div className={s.side}><SectionHeading id={id} title={incomeTitle} />
      <ul>{incomes.map((x, i) => <li key={x.name} data-done={all || i < done || undefined} data-on={i === on || undefined}>
        <button type="button" aria-pressed={i === on} onClick={() => pick(i)} onPointerEnter={e => { if (e.pointerType === 'mouse' && all) setOn(i); }}>
          <span className={s.what}><b>{x.name}</b><span>{x.example}</span></span><span className={s.sum}>{x.amount}</span><Tick />
        </button>
      </li>)}</ul></div>
  </div></section>;
}

const LOOKS = { photos: Photos, words: Words, lines: Lines, open: Open, rows: Rows };
export default function Income({ look }) { const Look = LOOKS[look]; return <Look />; }
