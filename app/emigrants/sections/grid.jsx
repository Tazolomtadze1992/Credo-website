// ბადე — the hairline grid used by the products and rates sections: cells split by 1px lines, a mono index,
// "+" marks on the four outer corners. Shared by the transfers, loans, deposits and community grids.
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
