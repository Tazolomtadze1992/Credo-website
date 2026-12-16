'use client';

// The three steps as buttons. Icons: three columns under the picture, a ring as the timer. List: one column beside the
// picture, the picked step opens its text (review only, STEP_LOOKS in review.jsx).
import GridIcon from '../grid/icons';
import g from '../grid/swiss-grid.module.css';
import { STEPS, STEP_MS } from './shared';
import s from './step-list.module.css';

export default function StepList({ look, active, onPick, onEnd, running, still }) {
  const list = look === 'list';
  const run = { style: { animationDuration: `${STEP_MS}ms`, animationPlayState: running ? 'running' : 'paused' }, 'data-still': still || undefined, onAnimationEnd: e => { e.stopPropagation(); onEnd(); } };
  return <ol className={`${s.list} ${g.frame}`} data-look={look}>
    {STEPS.map((step, i) => <li key={step.id}>
      <button type="button" className={s.step} aria-pressed={i === active} aria-describedby={list ? `step-${step.id}` : undefined} onClick={() => onPick(i)}>
        {list ? <GridIcon kind={step.icon} size={20} /> : <span className={s.top}>
          <GridIcon kind={step.icon} size={24} />
          {i === active && !still && <svg className={s.ring} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.500" /><circle cx="9" cy="9" r="7.500" pathLength="1" {...run} /></svg>}
        </span>}
        <strong>{list && `${i + 1}. `}{step.title}</strong>
        {!list && <span className={s.detail}>{step.detail}</span>}
      </button>
      {list && <div className={s.body} data-active={i === active}><div><p id={`step-${step.id}`}><i className={s.timer} aria-hidden="true">{i === active && <i {...run} />}</i>{step.detail}</p></div></div>}
    </li>)}
  </ol>;
}
