// The big number of an answer. Its digits roll to the new ones when something is picked; while an amount is typed they change at once
// (`still`), so the answer never runs behind the fingers. Every digit is counted from the right, so tens stay tens.
import s from './roll.module.css';

const DIGITS = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9';

export default function Roll({ value, still }) {
  return <>
    <span className={s.said}>{value}</span>
    <span className={s.roll} data-still={still || undefined} aria-hidden="true">
      {[...value].map((c, i) => {
        const place = value.length - i;
        return /\d/.test(c) ? <span key={place} className={s.digit}><span style={{ '--d': c }}>{DIGITS}</span></span> : <span key={`mark-${place}`}>{c}</span>;
      })}
    </span>
  </>;
}
