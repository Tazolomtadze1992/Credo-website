// Looks 5A, 5B and 4+5: the expats bento polished. The two cards are fuller and easier to read: larger words, a higher list with one
// chip instead of four, Credo's real card. What stands below differs: six cells (5A), all six rates and four cells (5B), the
// opening rows of look 4 (4+5). Icons and their motion come from the shared bento (../../products).
import ProductIcon from '../../products/ProductIcon';
import p from '../../products/products.module.css';
import BlueCard from '../BlueCard';
import { deposits, external, loans, only, range } from '../range-data.mjs';
import Groups, { GROUPS, Product } from './Groups';
import s from './bentos.module.css';

const byId = id => range.find(x => x.id === id);
const FEED = [
  { flag: 'gr', who: 'ლევანი', from: 'ათენი', amount: '+€300', fresh: true },
  { flag: 'it', who: 'ნინო', from: 'რომი', amount: '+€200' },
  { flag: 'us', who: 'გიორგი', from: 'ბოსტონი', amount: '+$450' },
  { flag: 'de', who: 'მარიამი', from: 'ბერლინი', amount: '+€150' },
  { flag: 'es', who: 'ნათია', from: 'მადრიდი', amount: '+€250' },
];

const Card = ({ id, className = '', children }) => {
  const x = byId(id);
  return <a className={`${s.card} ${className} ${p.hot}`} href={x.href} {...external}>
    <span className={s.copy}><h3>{x.title}</h3><p>{x.description}</p><span className={`${s.more} ${p.more}`}>გაიგე მეტი <ProductIcon kind="arrow" size={18} /></span></span>
    {children}
  </a>;
};
const Two = () => <div className={s.two}>
  <Card id="remittances" className={s.money}><span className={s.feed} aria-hidden="true"><span className={s.list}>{FEED.map(x => <span className={s.row} key={x.who}>
    <img src={`/assets/globe/flags/${x.flag}.svg`} width="24" height="17" alt="" /><span>{x.who}, {x.from}</span>{x.fresh && <em>ახლახან</em>}<b>{x.amount}</b>
  </span>)}</span></span></Card>
  <Card id="cards" className={s.cards}><span className={s.stage} aria-hidden="true"><span className={s.back} /><BlueCard className={s.front} /></span></Card>
</div>;

const Cell = ({ x, text = x.description }) => <li><a className={`${s.cell} ${p.hot}`} href={x.href} {...external}>
  <ProductIcon kind={x.icon} className={s.icon} /><span><h3>{x.title}</h3>{text && <p>{text}</p>}</span>
</a></li>;
const VIDEO = { ...byId('video'), icon: 'services' };
const Wrap = ({ children }) => <div className={`${p.variantBody} ${s.look}`}><Two />{children}</div>;

const [mortgage] = loans, [term] = deposits;
export const Calm = () => <Wrap><ul className={s.cells}>
  <Cell x={byId('loans')} text={`იპოთეკური ${mortgage.number}${mortgage.after}, ${mortgage.second}`} />
  <Cell x={byId('deposits')} text={`ვადიანი ${term.number}${term.after}, ლარში`} />
  {[...only(['binoteka', 'transfers', 'keepz']), VIDEO].map(x => <Cell key={x.id} x={x} />)}
</ul></Wrap>;

export const AllRates = () => <Wrap>
  <div className={s.rates}>{GROUPS.slice(0, 2).map(({ id, title, items }) => <div key={id}>
    <h3><a href={byId(id).href} {...external}>{title}</a></h3><ul>{items.map(x => <Product key={x.id} p={x} />)}</ul>
  </div>)}</div>
  <ul className={s.cells} data-four>{[...only(['binoteka', 'transfers', 'keepz']), VIDEO].map(x => <Cell key={x.id} x={x} text={null} />)}</ul>
</Wrap>;

const THREE = [GROUPS[0], GROUPS[1], { id: 'services', title: 'სერვისები', items: only(['binoteka', 'transfers', 'keepz', 'video']) }];
export const Both = () => <Wrap><div className={s.groups}><Groups groups={THREE} columns /></div></Wrap>;
