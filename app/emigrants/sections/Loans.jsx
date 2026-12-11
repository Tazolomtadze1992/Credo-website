'use client';

// Loans for emigrants (spec #6) in three designs for review (?loans=…). "გამოთვალე" opens the same loan in the
// calculator below. Figures are placeholders (emigrants-data.mjs).
import ProductIcon from '../products/ProductIcon';
import { LOAN_FORM_URL, loans } from '../emigrants-data.mjs';
import { openCalculator } from './calc-events';
import Grid, { Index } from './grid';
import SectionVariants from './variant-dock';
import x from './sections.module.css';

const ext = { target: '_blank', rel: 'noreferrer' };
const Note = () => <p className={x.placeholder}>საორიენტაციო პირობები. ზუსტ განაკვეთს ბანკი შენი შემოსავლისა და პროფილის მიხედვით განსაზღვრავს.</p>;
const range = l => `${l.amount[0]} – ${l.amount[1]}`;
const term = l => l.term.replace('ვადა ', '');
function Links({ l, center = true }) {
  return <span className={x.productLinks} data-start={!center || undefined}>
    <button type="button" className={x.link} onClick={() => openCalculator('loan', l.id)}>გამოთვალე</button>
    <a className={x.link} href={l.href} {...ext}>გაიგე მეტი</a>
  </span>;
}

/* A — the first draft: icon, title, terms as rows, the apply button. */
function Cards() {
  return <ul className={x.products}>
    {loans.map(l => <li key={l.id} className={x.product}>
      <span className={x.productIcon} aria-hidden="true"><ProductIcon kind={l.icon} size={24} /></span>
      <h3>{l.title}</h3>
      <p className={x.productText}>{l.text}</p>
      <dl className={x.terms}>
        <div><dt>თანხა</dt><dd>{range(l)}</dd></div>
        <div><dt>ვადა</dt><dd>{term(l)}</dd></div>
        <div><dt>განაკვეთი</dt><dd>{l.rate}<small>ეფექტური {l.effective}</small></dd></div>
      </dl>
      <div className={x.productActions}>
        <a className="action action-secondary" href={LOAN_FORM_URL} {...ext}>შეავსე განაცხადი</a>
        <Links l={l} />
      </div>
    </li>)}
  </ul>;
}

/* B, ბადე — one cell per loan, the rate at the foot where the eye compares; the fourth cell is the one application. */
function GridView() {
  return <Grid cols={4} rows={7}>
    {loans.map((l, i) => <li key={l.id}><div className={x.gCell}>
      <span className={x.gTop}><span className={x.gIcon}><ProductIcon kind={l.icon} size={24} /></span><Index n={i + 1} /></span>
      <h3 className={x.gTitle}>{l.title}</h3>
      <p className={x.gText}>{l.text}</p>
      <p className={x.gBig}>{l.rate}</p>
      <p className={x.gMeta}>ეფექტური {l.effective}</p>
      <dl className={x.gPair}>
        <div><dt>თანხა</dt><dd data-small>{range(l)}</dd></div>
        <div><dt>ვადა</dt><dd data-small>{term(l)}</dd></div>
      </dl>
      <span className={x.gLinks}>
        <button type="button" className={x.link} onClick={() => openCalculator('loan', l.id)}>გამოთვალე</button>
        <a className={x.link} href={l.href} {...ext}>გაიგე მეტი</a>
      </span>
    </div></li>)}
    <li><a className={`${x.gCell} ${x.gFeature}`} href={LOAN_FORM_URL} {...ext}>
      <span className={x.gTop}><Index n={4} /><ProductIcon kind="arrow" size={22} /></span>
      <h3 className={x.gTitle} data-end>შეავსე განაცხადი</h3>
      <p className={x.gText}>ერთი ფორმა ყველა სესხზე. ბანკირი დაგიკავშირდება და შენს შემთხვევაზე ზუსტ პირობებს გეტყვის.</p>
      <span className={x.gGo}>განაცხადის ფორმა <ProductIcon kind="arrow" size={18} /></span>
    </a></li>
  </Grid>;
}

/* C — one comparison table: the three loans side by side, one row each. */
function Table() {
  return <div className={x.tableWrap}>
    <table className={x.table}>
      <thead><tr><th scope="col">სესხი</th><th scope="col">თანხა</th><th scope="col">ვადა</th><th scope="col">განაკვეთი</th><th scope="col"><span className={x.srOnly}>მოქმედება</span></th></tr></thead>
      <tbody>{loans.map(l => <tr key={l.id}>
        <th scope="row"><span className={x.cellTitle}><span className={x.cellIcon} aria-hidden="true"><ProductIcon kind={l.icon} size={20} /></span><span><b>{l.title}</b><small>{l.text}</small></span></span></th>
        <td data-label="თანხა">{range(l)}</td>
        <td data-label="ვადა">{term(l)}</td>
        <td data-label="განაკვეთი"><span><b className={x.cellRate}>{l.rate}</b><small>ეფექტური {l.effective}</small></span></td>
        <td className={x.cellActions}><a className="action action-secondary" href={LOAN_FORM_URL} {...ext}>განაცხადი</a><Links l={l} center={false} /></td>
      </tr>)}</tbody>
    </table>
  </div>;
}

/* D — the rate leads, like the deposit cards: the number people compare comes first. */
function Rate() {
  return <ul className={x.products}>
    {loans.map(l => <li key={l.id} className={x.product}>
      <h3>{l.title}</h3>
      <p className={x.rate}><b>{l.rate}</b><span>ეფექტური {l.effective}</span></p>
      <p className={x.productText}>{l.text}</p>
      <dl className={x.terms}>
        <div><dt>თანხა</dt><dd>{range(l)}</dd></div>
        <div><dt>ვადა</dt><dd>{term(l)}</dd></div>
      </dl>
      <div className={x.productActions}>
        <a className="action action-secondary" href={LOAN_FORM_URL} {...ext}>შეავსე განაცხადი</a>
        <Links l={l} />
      </div>
    </li>)}
  </ul>;
}

const wrap = C => function Variant() { return <><C /><Note /></>; };
const VARIANTS = [
  { id: 'cards', letter: 'A', label: 'ბარათები', Component: wrap(Cards) },
  { id: 'grid', letter: 'B', label: 'ბადე', Component: wrap(GridView) },
  { id: 'table', letter: 'C', label: 'ცხრილი', Component: wrap(Table) },
  { id: 'rate', letter: 'D', label: 'განაკვეთი', Component: wrap(Rate) },
];
export default function Loans({ initial }) {
  return <SectionVariants name="loans" label="სესხები" variants={VARIANTS} initial={initial} />;
}
