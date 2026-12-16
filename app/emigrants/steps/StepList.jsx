'use client';

// The three steps as buttons, in columns under the picture. The ring beside the picked one is its timer.
import LiveIcon from '../../../components/LiveIcon';
import { STEPS, STEP_MS } from './shared';
import s from './step-list.module.css';

export default function StepList({ active, onPick, onEnd, running, still }) {
  const run = { style: { animationDuration: `${STEP_MS}ms`, animationPlayState: running ? 'running' : 'paused' }, onAnimationEnd: e => { e.stopPropagation(); onEnd(); } };
  return <ol className={s.list}>
    {STEPS.map((step, i) => <li key={step.id}>
      <button type="button" className={s.step} aria-pressed={i === active} onClick={() => onPick(i)}>
        <span className={s.top}>
          <LiveIcon kind={step.icon} size={24} />
          {i === active && !still && <svg className={s.ring} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.500" /><circle cx="9" cy="9" r="7.500" pathLength="1" {...run} /></svg>}
        </span>
        <strong>{step.title}</strong>
        <span className={s.detail}>{step.detail}</span>
      </button>
    </li>)}
  </ol>;
}
