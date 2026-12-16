'use client';

import { products } from '../emigrants-data.mjs';
import SwissGrid, { Corners } from '../grid/SwissGrid';
import GridIcon from '../grid/icons';
import g from '../grid/swiss-grid.module.css';
import { useGridVersion } from '../grid/review';
import ProductIcon from './ProductIcon';
import p from './products.module.css';

const external = { target: '_blank', rel: 'noreferrer' };

// One product: the whole cell is the link to its page.
export const ProductCell = ({ product: item }) => <a className={`${g.product} ${g.cell} ${g.live}`} data-cell href={item.href} {...external}>
  <GridIcon kind={item.icon} size={24} />
  <h3>{item.title}</h3>
  <p>{item.description}</p>
  <Corners />
</a>;

/* New: the Swiss grid, two rows of four. */
const ProductsGrid = () => <div className={g.products}><SwissGrid className={g.productsGrid}>
  {products.map(item => <li key={item.id}><ProductCell product={item} /></li>)}
</SwissGrid></div>;

export default function Products() {
  return useGridVersion() === 'new' ? <ProductsGrid /> : <ProductsLines />;
}

/* Current: an open grid, hairlines only, three across. */
function ProductsLines() {
  return <div className={p.variantBody}><ul className={`${p.rest} ${p.restOnly}`}>
    {products.map(item => <li key={item.id}><a className={`${p.restItem} ${p.hot}`} href={item.href} {...external}>
      <ProductIcon kind={item.icon} className={p.cellIcon} />
      <span><h3>{item.title}</h3><p>{item.description}</p></span>
      <ProductIcon kind="arrow" size={18} className={p.cellArrow} />
    </a></li>)}
  </ul></div>;
}
