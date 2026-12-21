// The hairline grid after the Swiss Grid concept: lines run on past the grid, a small plus marks every crossing, and a
// link or button cell gets a light tint and four corner marks on hover. Four columns, two on a tablet, plain rows on a phone.
import g from './swiss-grid.module.css';

// `wide`: the last cell's place is the rest of its row.
export default function SwissGrid({ wide, className = '', children }) {
  return <div className={g.frame}>
    <div className={g.stubs} data-side="top" aria-hidden="true"><i /><i /><i /><i /></div>
    <ul className={`${className} ${g.grid}`}>{children}</ul>
    <div className={g.stubs} data-side="bottom" data-wide={wide || undefined} aria-hidden="true">{wide ? <><i /><i /></> : <><i /><i /><i /><i /></>}</div>
  </div>;
}

export const Corners = () => ['tl', 'tr', 'bl', 'br'].map(at => <i key={at} className={g.corner} data-corner={at} aria-hidden="true" />);
