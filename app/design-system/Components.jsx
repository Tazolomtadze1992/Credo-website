'use client';

// Everything the pages are built of: the shared parts (parts.jsx), then the cells of the sections. Each one is the component the page itself uses.
import { useState } from 'react';
import Grid, { ActionCell } from '../emigrants/sections/grid';
import { CountryCell } from '../emigrants/sections/Transfers';
import { RateCell } from '../emigrants/rates/Rates';
import { currencies } from '../emigrants/rates/rates-data.mjs';
import { products, transferCountries } from '../emigrants/emigrants-data.mjs';
import { LoanList } from '../emigrants/sections/LoansDeposits';
import { products as loans } from '../emigrants/sections/loans-data.mjs';
import { ProductCell } from '../emigrants/products/Products';
import SwissGrid from '../emigrants/grid/SwissGrid';
import g from '../emigrants/grid/swiss-grid.module.css';
import Measured from './Measured';
import { PARTS } from './parts';
import d from './design-system.module.css';

const country = transferCountries[0];

// `code`: the component's name in the code, when it is not the same as the part's
const About = ({ name, code, rules, tokens = [] }) => <div className={d.part}>
  <h3>{name}</h3>
  <ul>{rules.map(rule => <li key={rule}>{rule}</li>)}</ul>
  {code ? <p className={d.tokens}><code>{code}</code></p> : tokens.length > 0 && <p className={d.tokens}>{tokens.map(token => <code key={token}>{token}</code>)}</p>}
</div>;

const CELLS = [
  { name: 'Country cell', rules: ['Shows content, so it stays still', 'The fee appears only when it differs'], tokens: ['--type-heading', '--type-text', '--type-strong', '--color-line'],
    cell: <li><CountryCell country={country} fee={country.fee.receive} /></li> },
  { name: 'Rate cell', rules: ['The rates people get are the big numbers', 'Up and down have an arrow, never colour alone'], tokens: ['--type-heading', '--type-strong', '--color-up', '--color-down'],
    cell: <li><RateCell currency={currencies[0]} /></li> },
  { name: 'Action cell', rules: ['Last in the grid, the only gray one', 'The whole cell is the button'], tokens: ['--type-heading', '--color-surface', '--color-surface-hover', '--color-action'],
    cell: <ActionCell kind="calc" title="კალკულატორი" text="დაითვალე, რამდენს მიიღებ Mycredo-ში." action="გამოთვლა" /> },
  { name: 'Product cell', rules: ['The whole cell is the link', 'Turns gray with corner marks on hover'], tokens: ['--type-heading', '--type-text', '--color-icon', '--color-surface', '--color-corner'],
    grid: <SwissGrid className={g.productsGrid}><li><ProductCell product={products[0]} /></li></SwissGrid> },
  { name: 'Loan and deposit cell', rules: ['A thin line between products, no box', 'One big number, always with the effective rate or the other currencies', 'Up to three facts, no bullets', 'One button, the calculator. The application is in its window', 'One blue link, the product’s page'], tokens: ['--type-strong', '--type-heading', '--type-text', '--color-surface', '--color-link'],
    grid: <LoanList items={loans.slice(0, 1)} /> },
];

export default function Components() {
  const [spacing, setSpacing] = useState(false);
  return <>
    <ul className={d.parts}>
      {PARTS.map(({ live, ...about }) => <li key={about.name}><About {...about} /><div className={d.live} lang="ka">{live}</div></li>)}
    </ul>
    <button type="button" className={d.toggle} aria-pressed={spacing} onClick={() => setSpacing(!spacing)}>{spacing ? 'Hide spacing' : 'Show spacing'}</button>
    <ul className={d.cells}>
      {CELLS.map(({ cell, grid, ...about }) => <li key={about.name}>
        <Measured on={spacing}><div className={d.single}>{grid ?? <Grid>{cell}</Grid>}</div></Measured>
        <About {...about} />
      </li>)}
    </ul>
  </>;
}
