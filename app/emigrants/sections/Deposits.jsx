'use client';

// Deposits for emigrants (spec #7) in three designs for review (?deposits=…). "გამოთვალე სარგებელი" opens the
// deposit calculator with this deposit's currency, term and rate. Figures are placeholders (emigrants-data.mjs).
import ProductIcon from '../products/ProductIcon';
import { DEPOSITS_URL, deposits } from '../emigrants-data.mjs';
import { openCalculator } from './calc-events';
import Grid, { Index } from './grid';
import SectionVariants from './variant-dock';
import x from './sections.module.css';

const ext = { target: '_blank', rel: 'noreferrer' };
const Note = () => <p className={x.placeholder}>საორიენტაციო განაკვეთები, დაბეგვრამდე.</p>;
const Calc = ({ d, label = 'გამოთვალე სარგებელი' }) => <button type="button" className="action action-secondary" onClick={() => openCalculator('deposit', d.calc)}>{label}</button>;
const Currencies = ({ d }) => <ul className={x.currencies} aria-label="ვალუტა">{d.currencies.map(c => <li key={c}>{c}</li>)}</ul>;

/* A — the first draft: rate first, then currencies and the rules. */
function Cards() {
  return <ul className={x.products}>
    {deposits.map(d => <li key={d.id} className={x.product}>
      <div className={x.depositHead}><h3>{d.title}</h3>{d.badge && <span className={x.badge}>{d.badge}</span>}</div>
      <p className={x.rate}><b>{d.rate}</b><span>წლიური, {d.rateNote}</span></p>
      <Currencies d={d} />
      <dl className={x.terms}>
        <div><dt>ვადა</dt><dd>{d.term}</dd></div>
        <div><dt>გაცემა</dt><dd>{d.payout}</dd></div>
        <div><dt>მინიმუმი</dt><dd>{d.min}</dd></div>
      </dl>
      <div className={x.productActions}>
        <Calc d={d} />
        <span className={x.productLinks}><a className={x.link} href={d.href} {...ext}>გაიგე მეტი</a></span>
      </div>
    </li>)}
  </ul>;
}

/* B, ბადე — one cell per deposit with the rate large at the foot; the fourth cell leads to every deposit's terms. */
function GridView() {
  return <Grid cols={4} rows={7}>
    {deposits.map((d, i) => <li key={d.id}><div className={x.gCell}>
      <span className={x.gTop}><span className={x.index}>{d.currencies.join(' · ')}</span>{d.badge ? <span className={x.badge}>{d.badge}</span> : <Index n={i + 1} />}</span>
      <h3 className={x.gTitle}>{d.title}</h3>
      <p className={x.gText}>{d.payout}</p>
      <p className={x.gBig}>{d.rate}</p>
      <p className={x.gMeta}>წლიური, {d.rateNote}</p>
      <dl className={x.gPair}>
        <div><dt>ვადა</dt><dd data-small>{d.term}</dd></div>
        <div><dt>მინიმუმი</dt><dd data-small>{d.min}</dd></div>
      </dl>
      <span className={x.gLinks}>
        <button type="button" className={x.link} onClick={() => openCalculator('deposit', d.calc)}>გამოთვალე</button>
        <a className={x.link} href={d.href} {...ext}>გაიგე მეტი</a>
      </span>
    </div></li>)}
    <li><a className={`${x.gCell} ${x.gFeature}`} href={DEPOSITS_URL} {...ext}>
      <span className={x.gTop}><Index n={4} /><ProductIcon kind="arrow" size={22} /></span>
      <h3 className={x.gTitle} data-end>ყველა ანაბარი</h3>
      <p className={x.gText}>სრული პირობები, ტარიფები და დაბეგვრა — ყველა ვალუტასა და ვადაზე.</p>
      <span className={x.gGo}>ნახე პირობები <ProductIcon kind="arrow" size={18} /></span>
    </a></li>
  </Grid>;
}

/* C — one comparison table. */
function Table() {
  return <div className={x.tableWrap}>
    <table className={x.table}>
      <thead><tr><th scope="col">ანაბარი</th><th scope="col">განაკვეთი</th><th scope="col">ვადა</th><th scope="col">სარგებლის გაცემა</th><th scope="col">მინიმუმი</th><th scope="col"><span className={x.srOnly}>მოქმედება</span></th></tr></thead>
      <tbody>{deposits.map(d => <tr key={d.id}>
        <th scope="row"><span className={x.cellStack}><b>{d.title}{d.badge && <span className={x.badge}>{d.badge}</span>}</b><small>{d.currencies.join(' · ')}</small></span></th>
        <td data-label="განაკვეთი"><span><b className={x.cellRate}>{d.rate}</b><small>{d.rateNote}</small></span></td>
        <td data-label="ვადა">{d.term}</td>
        <td data-label="სარგებლის გაცემა">{d.payout}</td>
        <td data-label="მინიმუმი">{d.min}</td>
        <td className={x.cellActions}><Calc d={d} label="გამოთვალე" /><a className={x.link} href={d.href} {...ext}>გაიგე მეტი</a></td>
      </tr>)}</tbody>
    </table>
  </div>;
}

/* D — the promoted deposit gets the stage; the other two sit beside it as compact rows. */
function Featured() {
  const lead = deposits.find(d => d.badge) ?? deposits[0], rest = deposits.filter(d => d !== lead);
  return <div className={x.featured}>
    <article className={x.featuredLead}>
      <div className={x.depositHead}><h3>{lead.title}</h3>{lead.badge && <span className={x.badge}>{lead.badge}</span>}</div>
      <p className={x.rate} data-size="xl"><b>{lead.rate}</b><span>წლიური, {lead.rateNote}</span></p>
      <Currencies d={lead} />
      <dl className={x.terms}>
        <div><dt>ვადა</dt><dd>{lead.term}</dd></div>
        <div><dt>გაცემა</dt><dd>{lead.payout}</dd></div>
        <div><dt>მინიმუმი</dt><dd>{lead.min}</dd></div>
      </dl>
      <div className={x.featuredActions}><Calc d={lead} /><a className={x.link} href={lead.href} {...ext}>გაიგე მეტი</a></div>
    </article>
    <ul className={x.featuredRest}>
      {rest.map(d => <li key={d.id}>
        <div><h3>{d.title}</h3><p>{d.term} · {d.payout}</p></div>
        <p className={x.rate} data-size="sm"><b>{d.rate}</b><span>{d.rateNote}</span></p>
        <div className={x.featuredActions}><Calc d={d} label="გამოთვალე" /><a className={x.link} href={d.href} {...ext}>გაიგე მეტი</a></div>
      </li>)}
    </ul>
  </div>;
}

const wrap = C => function Variant() { return <><C /><Note /></>; };
const VARIANTS = [
  { id: 'cards', letter: 'A', label: 'ბარათები', Component: wrap(Cards) },
  { id: 'grid', letter: 'B', label: 'ბადე', Component: wrap(GridView) },
  { id: 'table', letter: 'C', label: 'ცხრილი', Component: wrap(Table) },
  { id: 'featured', letter: 'D', label: 'აქცენტი', Component: wrap(Featured) },
];
export default function Deposits({ initial }) {
  return <SectionVariants name="deposits" label="ანაბრები" variants={VARIANTS} initial={initial} />;
}
