'use client';

// How to ask for the loan, played: the steps on the left, on the right a white window on gray with slow cubes, as on /emigrants and
// /expats. The open step's line is its timer. The amount and the length are the ones picked in the calculator. The window is drawn, not
// the app's own screens: the bank's real ones go here later.
//
// STORYBOARD, seconds from the moment a step opens (AT holds every number)
//   each screen   0    comes in from the right by 16px while the last one fades; its header, body and button keep their places
//   1 Mycredo     1.0  a press on "download"   1.2 the ring fills   2.9 "open"
//   2 the loan    1.3  a press on this loan, it turns blue
//   3 the form    0.6  the amount is typed     1.6 the length       2.8 a press on "send", then "sent"
//   4 the answer  0    the ring turns          2.0 it closes into a check   2.5 the SMS drops in from the top
//   5 the money   1.4  a press on "agree"      1.8 the contract leaves      2.0 the check and the amount
//
// Every screen's own look is its last frame, so with reduced motion it simply stands there finished.
import { useId, useRef, useState } from 'react';
import { PlayPause } from '../../../components/icons';
import SectionHeading from '../../../components/SectionHeading';
import { Check, useInView, useReducedMotion } from '../../emigrants/steps/shared';
import list from '../../emigrants/steps/step-list.module.css';
import { createScene } from '../../expats/video/canvas.mjs';
import { drawCubes, placeCubes } from '../../expats/video/cubes.mjs';
import { useScene } from '../../expats/video/shared';
import { loans } from '../loans-data.mjs';
import { steps, stepsTitle, title } from './digital-data.mjs';
import LiveIcon from '../../../components/LiveIcon';
import { Marks } from './parts';
import { lari } from './use-loan';
import s from './steps-play.module.css';

const LASTS = [4600, 3600, 4800, 5600, 5600]; // how long each step stays, ms
const AT = { download: 1, pick: 1.3, amount: 0.6, months: 1.6, send: 2.8, checked: 2, sms: 2.5, agree: 1.4, paid: 2 };
const at = seconds => ({ '--t': `${seconds}s` });

// The cubes of /expats, small enough to stand whole in the gray around the window, clear of it and of the pause button. Their clock
// stops with the pause and goes on from there.
const cubes = (places, size) => placeCubes(places).map(c => ({ ...c, size: c.size * size, alpha: c.alpha + 0.1 }));
const NARROW = cubes([[0.065, 0.13], [0.48, 0.06], [0.935, 0.33], [0.065, 0.56], [0.935, 0.74], [0.2, 0.94], [0.72, 0.94]], 0.36);
const WIDE = cubes([[0.1, 0.2], [0.19, 0.5], [0.87, 0.3], [0.09, 0.8], [0.81, 0.58], [0.92, 0.83]], 0.58); // over the whole page: more room at the sides
function createSmallCubes(canvas) {
  let clock = 4000, last = 0;
  return createScene(canvas, (ctx, state) => {
    if (state.live) { if (last) clock += Math.min(50, state.now - last); last = state.now; } else last = 0;
    drawCubes(ctx, { ...state, now: clock }, state.width > 560 ? WIDE : NARROW);
  });
}

const EMBLEM = '/assets/savings/credo-emblem-v5.svg';
const OTHERS = ['consumer', 'overdraft', 'student'].map(id => loans.find(l => l.id === id));
const months = n => `${n}\u00a0თვე`;

const Ring = () => <svg className={s.ring} viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="10" pathLength="1" /></svg>;
const Tick = () => <svg className={s.tick} viewBox="0 0 24 24" aria-hidden="true"><path d="m7.500 12.300 3 3 6-6.300" pathLength="1" /></svg>;
// The button at the foot of a screen: pressed at `t`, then its words change
const Press = ({ t, from, to }) => <span className={s.press} style={at(t)}><span className={s.before}>{from}</span><span className={s.after}>{to}</span></span>;
const Screen = ({ name, children, foot }) => <><p className={s.name}>{name}</p><div className={s.body}>{children}</div>{foot}</>;

const Download = () => <div className={s.middle}>
  <span className={s.icon}><img src={EMBLEM} width="52" height="52" alt="" /></span>
  <b>Mycredo</b>
  <span className={s.get} style={at(AT.download)}><span className={s.before}>გადმოწერა</span><Ring /><span className={s.after}>გახსნა</span></span>
</div>;

const Pick = () => <Screen name="სესხები"><ul className={s.pick}>{[{ title, fact: '70 000 ₾-მდე' }, ...OTHERS].map((l, i) => <li key={l.title} data-on={i === 0 || undefined} style={at(AT.pick)}><b>{l.title}</b><span>{l.fact}</span></li>)}</ul></Screen>;

const Form = ({ loan }) => <Screen name={title} foot={<Press t={AT.send} from="გაგზავნა" to={<><Check />გაგზავნილია</>} />}>
  <div className={s.form}>{[['სესხის თანხა', lari(loan.amount), AT.amount], ['ვადა', months(loan.months), AT.months]].map(([label, value, t]) => <p key={label}><span>{label}</span><b><i style={at(t)}>{value}</i></b></p>)}</div>
</Screen>;

const Reply = ({ loan }) => <>
  <div className={`${s.middle} ${s.answer}`} style={at(AT.checked)}><span className={s.mark} data-turns><Ring /><Tick /></span><span className={s.words}><b className={s.before}>განაცხადი იხილება</b><b className={s.after}>სესხი დამტკიცებულია</b></span></div>
  <div className={s.sms} style={at(AT.sms)}><img src={EMBLEM} width="20" height="20" alt="" /><p><b>Credo Bank</b><span>{lari(loan.amount)}, {months(loan.months)}. პირობებს აპში დაეთანხმე.</span></p></div>
</>;

const Money = ({ loan }) => <>
  <div className={s.contract} style={at(AT.agree)}><Screen name="ხელშეკრულება" foot={<Press t={AT.agree} from="ვეთანხმები" to="ვეთანხმები" />}>
    <dl>{[['თანხა', lari(loan.amount)], ['ვადა', months(loan.months)], ['თვეში', `${loan.payment}\u00a0₾`]].map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
  </Screen></div>
  <div className={`${s.middle} ${s.paid}`} style={at(AT.paid)}><span className={s.mark}><Ring /><Tick /></span><span>ანგარიშზე ჩაირიცხა</span><b className={s.sum}>{lari(loan.amount)}</b></div>
</>;

const SCENES = [Download, Pick, Form, Reply, Money];

export default function StepsPlay({ loan: now, link }) {
  // While a wrong amount is being typed in the calculator the story keeps the last right one
  const [loan, setLoan] = useState(now);
  if (!now.wrong && (now.amount !== loan.amount || now.months !== loan.months)) setLoan(now);
  const id = useId(), still = useReducedMotion(), [ref, inView] = useInView(), visits = useRef(0);
  // `visit` is new on every opening, so a step always starts from its beginning, also when you press the open one. The screen that
  // leaves stays as it was at that moment until it has faded.
  const [{ open, visit, left }, setNow] = useState({ open: 0, visit: 0, left: null });
  const [paused, setPaused] = useState(false);
  const go = next => { const v = ++visits.current; setNow(now => ({ open: next, visit: v, left: { open: now.open, visit: now.visit } })); };
  const running = inView && !paused, canvas = useScene(createSmallCubes, 0, running, still);
  const timer = { style: { animationDuration: `${LASTS[open]}ms`, animationPlayState: running ? 'running' : 'paused' }, onAnimationEnd: () => go((open + 1) % steps.length) };
  return <section className={s.section} aria-labelledby={id}><div className={s.play}>
    <div className={s.left}>
      <div className={s.title}><SectionHeading id={id} title={stepsTitle} alone /></div>
      <ol className={`${list.list} ${s.list}`} data-kind="open">{steps.map((x, i) => {
        const on = i === open;
        return <li key={x.name} data-on={on || undefined}>
          <button type="button" className={list.step} aria-pressed={on} onClick={() => { go(i); setPaused(false); }}>
            <span className={list.top}><LiveIcon kind={x.icon} size={24} /><strong>{x.name}</strong></span>
          </button>
          <div className={list.fold} aria-hidden={!on}><div><p className={list.text}><span className={list.line} aria-hidden="true">{on && !still && <i key={visit} className={list.fill} {...timer} />}</span>{x.text}</p></div></div>
        </li>;
      })}</ol>
      <div className={s.link}>{link}</div>
    </div>
    <div className={s.stage} ref={ref}>
      <canvas ref={canvas} className={s.cubes} aria-hidden="true" />
      <div className={s.window} aria-hidden="true">{[left, { open, visit }].map((x, i) => {
        if (!x) return null;
        const Scene = SCENES[x.open], leaving = i === 0;
        return <div key={x.visit} className={s.scene} data-play={!still || undefined} data-leaving={leaving || undefined} data-held={leaving || !running || undefined} data-first={x.visit === 0 || undefined}><Scene loan={loan} /></div>;
      })}</div>
      {!still && <button type="button" className={s.pause} onClick={() => setPaused(on => !on)}><PlayPause paused={paused} />{paused ? 'გაგრძელება' : 'პაუზა'}</button>}
      <Marks />
    </div>
  </div></section>;
}
