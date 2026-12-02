// The ბადე (grid) layout from the emigrants products section, fed with offers: Swiss hairline cells.
import ProductIcon from '../emigrants/products/ProductIcon';
import p from '../emigrants/products/products.module.css';
import g from './promo-grid.module.css';
import s from './promotions.module.css';

// Offer category → the emigrants line icon (each has its own hover motion).
const KIND = { l0: 'loan', l1: 'split', l2: 'card', l3: 'deposit', l4: 'remittance', l5: 'shield', l6: 'transfer', l7: 'qr', l8: 'services' };
const pad = i => String(i + 1).padStart(2, '0');

export default function PromoGrid({ items, narrow }) {
  return <div className={`${p.variantBody} ${g.root}`} data-narrow={narrow || undefined}>
    <div className={p.gridFrame}>
      <ul className={p.grid}>
        {items.map((it, i) => <li key={it.id}><a className={`${p.cell} ${p.hot} ${g.cell}`} href={it.href} data-done={it.done || undefined}>
          <span className={p.cellTop}>
            <ProductIcon kind={KIND[it.line] ?? 'services'} size={28} className={p.cellIcon} />
            <span className={p.index}>{pad(i)}</span>
          </span>
          <span className={g.cat}>{it.cat}</span>
          <h3>{it.title}</h3>
          <span className={g.meta}><span>{it.date}</span>{it.badge && <span className={s.badge} data-tone={it.badge.tone}>{it.badge.label}</span>}</span>
          <ProductIcon kind="arrow" size={18} className={p.cellArrow} />
        </a></li>)}
      </ul>
      <i className={p.plus} style={{ left: 0, top: 0 }} aria-hidden="true" />
      <i className={p.plus} style={{ left: '100%', top: 0 }} aria-hidden="true" />
      <i className={p.plus} style={{ left: 0, top: '100%' }} aria-hidden="true" />
      <i className={p.plus} style={{ left: '100%', top: '100%' }} aria-hidden="true" />
    </div>
  </div>;
}
