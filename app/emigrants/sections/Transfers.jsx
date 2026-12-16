'use client';

// Money transfers and currency rates (spec #4, #5) in tabs: send, receive, rates. Each country is a cell
// with its systems, currencies and fee for the picked direction. Systems and fees are placeholders.
import { useId, useRef, useState } from 'react';
import { TRANSFERS_URL, transferCountries, transferTabs } from '../emigrants-data.mjs';
import Rates from '../rates/Rates';
import { RATES_URL } from '../rates/rates-data.mjs';
import SwissTabs from '../grid/SwissTabs';
import Grid, { ActionCell, Cell } from './grid';
import MoreLink from './more-link';
import { useGlide } from './use-glide';
import x from './sections.module.css';

const Flag = ({ id }) => <img className={x.flag} src={`/assets/globe/flags/${id}.svg`} alt="" width="22" height="15" />;
// The three most used countries first; "ყველა ქვეყანა" opens the rest in place.
const SORTED = [...transferCountries.filter(c => c.top), ...transferCountries.filter(c => !c.top)];
const TOP = SORTED.filter(c => c.top).length;

// send and receive share a panel
export const TABS = [...transferTabs.map(t => ({ ...t, panel: 'transfers' })), { id: 'rates', label: 'ვალუტის კურსები', short: 'კურსები' }];
// One country: its systems, then currency and fee. No fee given, no fee shown.
export function CountryCell({ country: c, fee }) {
  return <Cell>
    <span className={x.gTop}><Flag id={c.id} /></span>
    <h3 className={x.gTitle}>{c.name}</h3>
    <p className={x.gText}>{c.systems.map(name => name.replaceAll(' ', '\u00a0')).join(', ')}</p>
    <dl className={x.gPair}>
      <div><dt>ვალუტა</dt><dd>{c.currencies.join(', ')}</dd></div>
      {/* one line, like the currency beside it, so the block is as tall with a fee as without and nothing moves between the tabs */}
      {fee && <div><dt><span className={x.feeFrom}>Mycredo-ს </span>საკომისიო</dt><dd>{fee.replace('Mycredo-დან ', '')}</dd></div>}
    </dl>
  </Cell>;
}

// Every country as a cell. tab: 'send' or 'receive'.
function Countries({ tab }) {
  const [all, setAll] = useState(false);
  const countries = all ? SORTED : SORTED.slice(0, TOP);
  // a fee that is the same everywhere is left to the tariffs link, not repeated in every cell
  const sameFee = transferCountries.every(c => c.fee[tab] === transferCountries[0].fee[tab]);
  return <Grid>
    {countries.map(c => <li key={c.id} data-more={!c.top || undefined} onAnimationEnd={e => { e.currentTarget.style.animation = 'none'; }}><CountryCell country={c} fee={!sameFee && c.fee[tab]} /></li>)}
    <ActionCell key="all" kind="globe" wide={all} aria-expanded={all} onClick={() => setAll(!all)}
      title={all ? 'ნაკლების ნახვა' : 'ყველა ქვეყანა'}
      text={all ? 'დატოვე მხოლოდ ხშირად გამოყენებული ქვეყნები.' : `კიდევ ${SORTED.length - TOP} ქვეყანა, მათ შორის ესპანეთი და გერმანია.`}
      action={all ? 'დახურვა' : 'ნახვა'} />
  </Grid>;
}

export default function Transfers() {
  const id = useId();
  const [tab, setTab] = useState('send');
  // The direction stays put behind the rates tab; both panels stay mounted, so an opened country list survives a switch.
  const [direction, setDirection] = useState('send');
  const rates = tab === 'rates';
  const panels = useRef(null);
  const beforeSwitch = useGlide(panels, tab);
  // With the arrow keys everything jumps: nothing to wait for.
  function choose(next, how) {
    if (next === tab) return;
    if (!how?.keys) beforeSwitch();
    setTab(next);
    if (next !== 'rates') setDirection(next);
  }
  return <div className={x.transferFrame}>
    <SwissTabs tabs={TABS} value={tab} onChange={choose} id={id} label="გზავნილები და ვალუტის კურსები" />
    <div ref={panels} className={`${x.panels} ${x.transferPanels}`}>
      <div id={`${id}-transfers-panel`} role="tabpanel" aria-labelledby={`${id}-${direction}`} hidden={rates}><Countries tab={direction} /></div>
      <div id={`${id}-rates-panel`} role="tabpanel" aria-labelledby={`${id}-rates`} hidden={!rates}><Rates /></div>
    </div>
    {/* The tab's link sits beside the tabs; on a phone, under the cards */}
    {rates ? <MoreLink href={RATES_URL}>ყველა ვალუტა</MoreLink> : <MoreLink href={TRANSFERS_URL}>ტარიფები და პირობები</MoreLink>}
  </div>;
}
