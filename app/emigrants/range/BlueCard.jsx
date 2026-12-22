// Credo's blue card, flat, drawn from the bank's emblem and a chip. The silver one belongs to რჩეული.
import { EMBLEM } from '../rcheuli/card-art.mjs';
import s from './blue-card.module.css';

export default function BlueCard({ className = '' }) {
  return <span className={`${s.card} ${className}`} aria-hidden="true">
    <svg viewBox="0 0 340 214">
      <g fill="#fff" transform="translate(24 22) scale(1.15)">{EMBLEM.map(d => <path key={d.slice(0, 12)} d={d} />)}</g>
      <rect x="24" y="92" width="42" height="32" rx="7" fill="oklch(.88 .045 85)" /><path d="M24 103h14v10H24M66 103H52v10h14M38 92v32M52 92v32" fill="none" stroke="oklch(.62 .05 85)" />
      <circle cx="272" cy="176" r="17" fill="oklch(.63 .22 29)" /><circle cx="294" cy="176" r="17" fill="oklch(.79 .16 75 / .92)" />
      <text x="24" y="182" fill="#fff" fontSize="15" fontWeight="550" letterSpacing="1.5">•••• 2026</text>
    </svg>
  </span>;
}
