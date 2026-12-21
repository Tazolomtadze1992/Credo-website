'use client';

// The three steps as buttons that drive the picture (Steps.jsx). `kind`:
//   'row'    three columns under the picture (the present design); the ring beside the picked one's icon is its timer
//   'stack'  one above the other beside the picture, every text shown, the same ring
//   'open'   short rows beside the picture, as on /expats and accessgrid.com: only the picked one opens to its text, with a
//            thin line down its left that fills as its timer
//   'rail'   one above the other, every text shown, on a line under the icons whose piece by the picked step fills as its timer
import LiveIcon from '../../../components/LiveIcon';
import { STEPS, STEP_MS } from './shared';
import s from './step-list.module.css';

export default function StepList({ kind = 'row', active, onPick, onEnd, running, still }) {
  const run = { style: { animationDuration: `${STEP_MS}ms`, animationPlayState: running ? 'running' : 'paused' }, onAnimationEnd: e => { e.stopPropagation(); onEnd(); } };
  const ring = <svg className={s.ring} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.500" /><circle cx="9" cy="9" r="7.500" pathLength="1" {...run} /></svg>;
  const open = kind === 'open';
  return <ol className={s.list} data-kind={kind}>
    {STEPS.map((step, i) => {
      const on = i === active, timer = on && !still;
      return <li key={step.id} data-on={on || undefined}>
        <button type="button" className={s.step} aria-pressed={on} onClick={() => onPick(i)}>
          <span className={s.top}>
            <LiveIcon kind={step.icon} size={24} />
            {open ? <strong>{step.title}</strong> : timer && kind !== 'rail' && ring}
          </span>
          {!open && <strong>{step.title}</strong>}
          {!open && <span className={s.detail}>{step.detail}</span>}
          {kind === 'rail' && <span className={s.rail} aria-hidden="true">{timer && <i className={s.fill} {...run} />}</span>}
        </button>
        {open && <div className={s.fold} aria-hidden={!on}><div>
          <p className={s.text}><span className={s.line} aria-hidden="true">{timer && <i className={s.fill} {...run} />}</span>{step.detail}</p>
        </div></div>}
      </li>;
    })}
  </ol>;
}
