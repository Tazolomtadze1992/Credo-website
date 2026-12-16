// The page's own drop-down list: a white panel under its button or field, and its rows. Never the system's.
// Who opens it decides how it works: a form's field (emigrants/booking/Select.jsx), or the day and hour field, which puts a calendar in the panel (emigrants/booking/When.jsx).
//   open · up: it opens over the field, not under · keys: from the keyboard, so no motion
// The offers page's sort button (promotions/promo-sort.jsx) still has its own copy of this look.
// Its place (top, left, right) comes from className or style.
import { Tick } from './icons';
import m from './Menu.module.css';

export default function Menu({ open, up, keys, className = '', ...rest }) {
  return <div className={`${m.menu} ${className}`.trim()} data-open={open || undefined} data-up={up || undefined} data-keys={keys || undefined} {...rest} />;
}

// `on` marks the picked row
export function MenuRow({ on, children, ...rest }) {
  return <div className={m.row} data-on={on || undefined} {...rest}><span>{children}</span><Tick /></div>;
}
