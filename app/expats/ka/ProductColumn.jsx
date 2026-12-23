import MoreLink from "../../../components/MoreLink";
import { Fragment, } from "react";
import l from "./LoansDeposits.module.css";

/* Line art for each product's tile */
const ICONS = {
  mortgage: (
    <>
      <path d="M7 22 24 9l17 13" />
      <path d="M11 19v20h26V19" />
      <path d="M20 39V28h8v11" />
    </>
  ),
  consumer: (
    <>
      <rect x="7" y="13" width="34" height="24" rx="4" />
      <path d="M7 20h34" />
      <circle cx="31" cy="29" r="3" />
    </>
  ),
  auto: (
    <>
      <path d="M8 30v-5l4-9h24l4 9v5" />
      <path d="M6 30h36v6H6z" />
      <circle cx="14" cy="36" r="3" />
      <circle cx="34" cy="36" r="3" />
    </>
  ),
  term: (
    <>
      <rect x="6" y="7" width="36" height="32" rx="5" />
      <circle cx="24" cy="23" r="7" />
      <path d="M24 16v3M24 27v3M17 23h3M28 23h3M12 39v3M36 39v3" />
    </>
  ),
  growth: (
    <>
      <path d="M8 40h32" />
      <rect x="11" y="28" width="7" height="12" rx="1.5" />
      <rect x="21" y="20" width="7" height="20" rx="1.5" />
      <rect x="31" y="12" width="7" height="28" rx="1.5" />
      <path d="m10 20 9-7 6 4 11-9" />
      <path d="M31 8h5v5" />
    </>
  ),
  demand: (
    <>
      <path d="M8 14h28a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V14Z" />
      <path d="M8 14l22-6 2 6" />
      <path d="M40 23h-8a3 3 0 0 0 0 6h8" />
      <circle cx="32" cy="26" r="0.8" fill="currentColor" />
    </>
  ),
  child: (
    <>
      <circle cx="24" cy="24" r="16" />
      <path d="M18 28a7 7 0 0 0 12 0" />
      <path d="M18 20v1M30 20v1" />
      <path d="M24 8c-3 2-3 6 1 6" />
    </>
  ),
  certificate: (
    <>
      <path d="M31 36H10a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3h28a3 3 0 0 1 3 3v12" />
      <path d="M14 17h20M14 24h10" />
      <circle cx="35" cy="31" r="5" />
      <path d="m32 35-1 7 4-2 4 2-1-7" />
    </>
  ),
  green: (
    <>
      <path d="M24 41V22" />
      <path d="M24 27C13 27 9 20 9 11c10 0 15 6 15 16Z" />
      <path d="M24 32c0-8 5-13 15-13 0 9-5 13-15 13Z" />
      <path d="M15 41h18" />
    </>
  ),
  piggy: (
    <>
      <path d="M10 24c0-6 6-10 14-10 3 0 5 .5 7 1.5l5-3v6c2 1.5 3 3 3.5 5H43v7h-4c-1 2-2 3-4 4.5V40h-6v-3H20v3h-6v-5c-2.5-2.5-4-6-4-11Z" />
      <path d="M19 20c3-1 6-1 9 0" />
      <circle cx="33" cy="23" r="0.8" fill="currentColor" />
      <path d="M10 24c-3 0-4-2-4-4" />
    </>
  ),
};

/* "**…**" in a checklist line is set in bold */
function Rich({ text }) {
  return text.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>));
}

/* One product column, shared by the expats loans and deposits and the deposits pages: a tile in the product's own colour,
   name, one line, a checklist, then the action passed in (a button) and "გაიგე მეტი" */
export default function ProductColumn({ item, children }) {
  return (
    <article className={l.col}>
      <span className={l.tile} data-tone={item.tone} aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {ICONS[item.id]}
        </svg>
      </span>
      <h3 className={l.name}>{item.title}</h3>
      <p className={l.text}>{item.text}</p>
      <ul className={l.points}>
        {item.points.map((point) => (
          <li key={point}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
            <span>
              <Rich text={point} />
            </span>
          </li>
        ))}
      </ul>
      <div className={l.actions}>
        {children}
        <MoreLink plain href={item.href} aria-label={`გაიგე მეტი - ${item.title}`}>გაიგე მეტი</MoreLink>
      </div>
    </article>
  );
}
