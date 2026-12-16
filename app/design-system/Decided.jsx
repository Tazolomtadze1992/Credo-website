'use client';

// The rules, or the same list as a log: why, when, and what was replaced.
import { useState } from 'react';
import { DECIDED } from './decisions.mjs';
import d from './design-system.module.css';

export default function Decided() {
  const [log, setLog] = useState(false);
  return <>
    <button type="button" className={d.toggle} aria-pressed={log} onClick={() => setLog(!log)}>{log ? 'Hide the reasons' : 'Show the reasons'}</button>
    <div className={d.groups}>
      {DECIDED.map(({ group, items }) => {
        // a date shared by the whole group is said once, beside its name
        const shared = items.every(item => item.date === items[0].date) && items[0].date;
        return <div key={group} className={d.group}>
        <h3>{group}{log && shared && <span> {shared}</span>}</h3>
        <ul>{items.filter(item => log || !item.replacedBy).map(item => <li key={item.rule} data-replaced={item.replacedBy ? true : undefined}>
          <p>{item.replacedBy ? <s>{item.rule}</s> : item.rule}</p>
          {log && <p className={d.why}>{[item.replacedBy ? `Now: ${item.replacedBy}` : item.why, !shared && item.date].filter(Boolean).join(' ')}</p>}
        </li>)}</ul>
        </div>;
      })}
    </div>
  </>;
}
