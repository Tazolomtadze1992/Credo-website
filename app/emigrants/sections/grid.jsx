// ბადე — the hairline grid used by the products and rates sections: cells split by 1px lines, a mono index,
// "+" marks on the four outer corners. Shared by the transfers, rates, loans and deposits grids.
import ProductIcon from '../products/ProductIcon';
import x from './sections.module.css';

export const Index = ({ n }) => <span className={x.index}>{String(n).padStart(2, '0')}</span>;

// rows: how many content rows each cell has. Given, the cells share rows (subgrid) so titles, rates and
// footers line up across a row of cells even when one cell's text wraps longer.
export default function Grid({ cols = 3, narrow, rows, children }) {
  return <div className={x.gridFrame}>
    <ul className={x.grid} data-cols={cols} data-narrow={narrow || undefined} data-sub={rows ? true : undefined} style={rows ? { '--rows': rows } : undefined}>{children}</ul>
    {[[0, 0], ['100%', 0], [0, '100%'], ['100%', '100%']].map(([left, top]) => <i key={`${left}${top}`} className={x.plus} style={{ left, top }} aria-hidden="true" />)}
  </div>;
}

// The last cell of a grid when it is an action: tinted, icon on the left like the flags beside it. `wide` fills the
// rest of the row on a four-column grid.
export function ActionCell({ icon, title, text, action, wide, ...button }) {
  return <li data-wide={wide || undefined}><button type="button" className={x.gCell} data-compact data-action {...button}>
    <span className={x.gTop}><span className={x.gIcon}>{icon}</span></span>
    <span className={x.gTitle}>{title}</span>
    <span className={x.gText}>{text}</span>
    <span className={x.gGo}>{action}<ProductIcon kind="arrow" size={18} /></span>
  </button></li>;
}
