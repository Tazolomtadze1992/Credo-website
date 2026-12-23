'use client';

// Products and services: the one section that keeps the grid with plus marks, two rows of four.
import LiveIcon from '../../../components/LiveIcon';
import { products } from '../emigrants-data.mjs';
import SwissGrid, { Corners } from '../grid/SwissGrid';
import g from '../grid/swiss-grid.module.css';

const external = { target: '_blank', rel: 'noreferrer' };

// One product: the whole cell is the link to its page. data-cell: the icon moves when the pointer is anywhere in it (LiveIcon).
export const ProductCell = ({ product: item }) => <a className={`${g.product} ${g.cell} ${g.live}`} data-cell href={item.href} {...external}>
  <LiveIcon kind={item.icon} size={24} />
  <h3>{item.title}</h3>
  <p>{item.description}</p>
  <Corners />
</a>;

export default function Products({ items = products }) {
  return <div className={g.products} data-line-ends><SwissGrid className={g.productsGrid}>
    {items.map(item => <li key={item.id}><ProductCell product={item} /></li>)}
  </SwissGrid></div>;
}
