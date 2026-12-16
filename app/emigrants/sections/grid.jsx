'use client';

// ბადე — the hairline grid of the transfers and rates tabs: cells split by 1px lines,
// "+" marks on the four outer corners.
import ProductIcon from '../products/ProductIcon';
import SwissGrid, { Corners } from '../grid/SwissGrid';
import GridIcon from '../grid/icons';
import g from '../grid/swiss-grid.module.css';
import { useGridVersion } from '../grid/review';
import x from './sections.module.css';

// rows: how many content rows each cell has. Given, the cells share rows (subgrid) so titles, rates and
// footers line up across a row of cells even when one cell's text wraps longer.
export default function Grid({ cols = 3, narrow, rows, wide, children }) {
  if (useGridVersion() === 'new') return <SwissGrid wide={wide} className={`${x.grid} ${g.tabGrid}`} data-cols={cols} data-sub={rows ? true : undefined} style={rows ? { '--rows': rows } : undefined}>{children}</SwissGrid>;
  return <div className={x.gridFrame}>
    <ul className={x.grid} data-cols={cols} data-narrow={narrow || undefined} data-sub={rows ? true : undefined} style={rows ? { '--rows': rows } : undefined}>{children}</ul>
    {[[0, 0], ['100%', 0], [0, '100%'], ['100%', '100%']].map(([left, top]) => <i key={`${left}${top}`} className={x.plus} style={{ left, top }} aria-hidden="true" />)}
  </div>;
}

// A cell that only shows something: no hover, as there is nothing to click.
export function Cell({ children }) {
  return <div className={`${x.gCell} ${useGridVersion() === 'new' ? g.cell : ''}`} data-compact>{children}</div>;
}

// The last cell of a grid when it is an action: tinted, icon on the left like the flags beside it. `wide` fills the
// rest of the row on a four-column grid.
export function ActionCell({ icon, kind, title, text, action, wide, ...button }) {
  const isNew = useGridVersion() === 'new';
  return <li data-wide={wide || undefined}><button type="button" className={`${x.gCell} ${isNew ? `${g.cell} ${g.live}` : ''}`} data-compact data-action data-cell {...button}>
    <span className={x.gTop}><span className={x.gIcon}>{isNew ? <GridIcon kind={kind} size={24} /> : icon}</span></span>
    <span className={x.gTitle} data-title>{title}</span>
    <span className={x.gText}>{text}</span>
    <span className={x.gGo}>{action}<ProductIcon kind="arrow" size={18} /></span>
    {isNew && <Corners />}
  </button></li>;
}
