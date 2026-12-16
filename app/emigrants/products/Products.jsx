'use client';

// Products and services: the one section that keeps the grid with plus marks, two rows of four.
import { products } from '../emigrants-data.mjs';
import SwissGrid, { Corners } from '../grid/SwissGrid';
import GridIcon from '../grid/icons';
import g from '../grid/swiss-grid.module.css';

const external = { target: '_blank', rel: 'noreferrer' };

// One product: the whole cell is the link to its page. data-cell: the icon moves when the pointer is anywhere in it (../grid/icons.jsx).
export const ProductCell = ({ product: item }) => <a className={`${g.product} ${g.cell} ${g.live}`} data-cell href={item.href} {...external}>
  <GridIcon kind={item.icon} size={24} />
  <h3>{item.title}</h3>
  <p>{item.description}</p>
  <Corners />
</a>;

export default function Products() {
  return <div className={g.products}><SwissGrid className={g.productsGrid}>
    {products.map(item => <li key={item.id}><ProductCell product={item} /></li>)}
  </SwissGrid></div>;
}
