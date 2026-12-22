// Look 5: the bento from /expats (?products=bento) with the emigrants' products, his pick on 22 Dec 2026. Two products are big and
// show a piece of themselves, the rest stand in an open grid of fine lines. The layout and its motion are the same styles
// (../products/products.module.css); bentos.module.css gives them this page's grays and type. polished/ has the polished versions.
import { products } from '../emigrants-data.mjs';
import ProductIcon from '../products/ProductIcon';
import p from '../products/products.module.css';
import { external } from './range-data.mjs';
import s from './bentos.module.css';

const byId = id => products.find(x => x.id === id);

// ── What a big card shows ──
const FEED = [
  { flag: 'gr', who: 'ლევანი · ათენი', amount: '+€300', fresh: true },
  { flag: 'it', who: 'ნინო · რომი', amount: '+€200' },
  { flag: 'us', who: 'გიორგი · ბოსტონი', amount: '+$450' },
  { flag: 'de', who: 'მარიამი · ბერლინი', amount: '+€150' },
];
const Feed = () => <span className={p.feed} aria-hidden="true"><span className={p.feedList}>
  {FEED.map(row => <span className={p.feedRow} data-fresh={row.fresh || undefined} key={row.who}>
    <img src={`/assets/globe/flags/${row.flag}.svg`} width="20" height="14" alt="" />
    <span className={p.feedWho}>{row.who}</span>
    <span className={p.feedAmount}>{row.amount}</span>
    <span className={p.feedChip}>{row.fresh ? 'ახლახან' : 'მიღებულია'}</span>
  </span>)}
</span></span>;

const Plastic = () => <span className={p.cardStage} aria-hidden="true">
  <span className={`${p.plastic} ${p.plasticBack}`} />
  <span className={p.plastic}>
    <i className={p.emblem} /><span className={p.plasticChip} /><span className={p.plasticNumber}>•••• 4567</span><span className={p.plasticTag}>ციფრული</span>
  </span>
</span>;

// ── The parts of the bento ──
function Feature({ id, hover = '', children }) {
  const item = byId(id);
  return <a className={`${p.feature} ${hover} ${p.hot}`} href={item.href} {...external}>
    <span className={p.featureCopy}>
      <ProductIcon kind={item.icon} size={28} className={p.cellIcon} />
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      <span className={p.more}>გაიგე მეტი <ProductIcon kind="arrow" size={18} /></span>
    </span>
    {children}
  </a>;
}
const Remittances = () => <Feature id="remittances" hover={p.featureRemit}><Feed /></Feature>;
const Cards = () => <Feature id="cards" hover={p.featureCard}><Plastic /></Feature>;

const Bento = ({ rest, children }) => <div className={`${p.variantBody} ${s.look}`}><div className={`${p.bento} ${s.bento}`}>
  {children}
  <ul className={p.rest}>{rest.map(byId).map(item => <li key={item.id}><a className={`${p.restItem} ${p.hot}`} href={item.href} {...external}>
    <ProductIcon kind={item.icon} className={p.cellIcon} />
    <span><h3>{item.title}</h3><p>{item.description}</p></span>
    <ProductIcon kind="arrow" size={18} className={p.cellArrow} />
  </a></li>)}</ul>
</div></div>;

export const Expats = () => <Bento rest={['loans', 'deposits', 'binoteka', 'transfers', 'keepz', 'services']}><Remittances /><Cards /></Bento>;
