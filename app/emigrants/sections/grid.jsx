'use client';

// The cells of the transfers and rates tabs: space between them, a line only between columns.
import { Arrow } from '../../../components/icons';
import LiveIcon from '../../../components/LiveIcon';
import x from './sections.module.css';

// Four rows inside every cell, shared across a row of cells (subgrid), so titles, rates and footers line up even when one
// cell's text wraps longer.
export default function Grid({ children }) { return <ul className={x.grid}>{children}</ul>; }

// A cell that only shows something: no hover, as there is nothing to click.
export function Cell({ children }) { return <div className={x.gCell}>{children}</div>; }

// The last cell of a grid when it is an action: tinted, icon on the left like the flags beside it. `stays`: it closes
// something here, so no arrow. data-cell: the icon moves when the pointer is anywhere in it (LiveIcon).
export function ActionCell({ kind, title, text, action, stays, ...button }) {
  return <li data-last><button type="button" className={`${x.gCell} ${x.gAction}`} data-cell {...button}>
    <span className={x.gTop}><span className={x.gIcon}><LiveIcon kind={kind} size={24} /></span></span>
    <span className={x.gTitle}>{title}</span>
    <span className={x.gText}>{text}</span>
    <span className={x.gGo}>{action}{!stays && <Arrow />}</span>
  </button></li>;
}
