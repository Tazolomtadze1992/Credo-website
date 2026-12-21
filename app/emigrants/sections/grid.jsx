'use client';

// The cells of the transfers and rates tabs: space between them, a line only between columns. With the lines of the Swiss grid
// (../grid/lines.jsx) they stand in the full grid instead.
import { Arrow } from '../../../components/icons';
import LiveIcon from '../../../components/LiveIcon';
import SwissGrid, { Corners } from '../grid/SwissGrid';
import { useLines } from '../grid/lines';
import g from '../grid/swiss-grid.module.css';
import x from './sections.module.css';

// Four rows inside every cell, shared across a row of cells (subgrid), so titles, rates and footers line up even when one
// cell's text wraps longer. `wide`: the last cell's place is the rest of its row.
export default function Grid({ wide, children }) {
  return useLines() ? <div className={g.room} data-line-ends><SwissGrid wide={wide} className={`${x.grid} ${x.lined}`}>{children}</SwissGrid></div> : <ul className={`${x.grid} ${x.open}`}>{children}</ul>;
}

// A cell that only shows something: no hover, as there is nothing to click.
export function Cell({ children }) { return <div className={x.gCell}>{children}</div>; }

// The last cell of a grid when it is an action: tinted, icon on the left like the flags beside it. `stays`: it closes
// something here, so no arrow. data-cell: the icon moves when the pointer is anywhere in it (LiveIcon).
export function ActionCell({ kind, title, text, action, stays, wide, ...button }) {
  const lines = useLines();
  return <li data-last data-wide={(lines && wide) || undefined}><button type="button" className={`${x.gCell} ${x.gAction} ${lines ? g.live : ''}`.trim()} data-cell {...button}>
    <span className={x.gTop}><span className={x.gIcon}><LiveIcon kind={kind} size={24} /></span></span>
    <span className={x.gTitle}>{title}</span>
    <span className={x.gText}>{text}</span>
    <span className={x.gGo}>{action}{!stays && <Arrow />}</span>
    {lines && <Corners />}
  </button></li>;
}
