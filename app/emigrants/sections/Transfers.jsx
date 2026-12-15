'use client';

// Money transfers and currency rates (spec #4, #5) behind one switcher: send, receive, rates. The transfer designs
// for review (?transfers=…) show a country's systems, currencies, how the money arrives, the fee and the terms for
// the picked direction; the rates tab is RatesVariants (?rates=…). Systems and fees are placeholders.
import { createContext, useContext, useId, useLayoutEffect, useRef, useState } from 'react';
import { TRANSFERS_URL, transferCountries, transferTabs } from '../emigrants-data.mjs';
import RatesVariants from '../rates/RatesVariants';
import { RATES_URL, currencies } from '../rates/rates-data.mjs';
import Grid, { ActionCell } from './grid';
import MoreLink from './more-link';
import SectionVariants from './variant-dock';
import x from './sections.module.css';

const Flag = ({ id }) => <img className={x.flag} src={`/assets/globe/flags/${id}.svg`} alt="" width="22" height="15" />;
// The three most used countries first; "ყველა ქვეყანა" opens the rest in place.
const SORTED = [...transferCountries.filter(c => c.top), ...transferCountries.filter(c => !c.top)];
const TOP = SORTED.filter(c => c.top).length;
function useCountries() {
  const [all, setAll] = useState(false);
  const toggle = <button type="button" className={`action action-secondary ${x.seeAll}`} aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'ნაკლების ნახვა' : `ყველა ქვეყანა (${SORTED.length})`}</button>;
  return [all ? SORTED : SORTED.slice(0, TOP), toggle, all, setAll];
}
const Note = () => <p className={x.placeholder}>სისტემები და საკომისიოები საორიენტაციოა და ქვეყნისა და თანხის მიხედვით იცვლება.</p>;

// 'send' or 'receive', picked in the switcher above the designs.
const Direction = createContext('send');
const TABS = [...transferTabs, { id: 'rates', label: 'ვალუტის კურსები', short: 'კურსები' }];
function Tabs({ value, onChange, id }) {
  const at = TABS.findIndex(t => t.id === value);
  return <div className={x.segment} role="tablist" aria-label="გზავნილები და ვალუტის კურსები" style={{ '--tabs': TABS.length }}>
    <i className={x.segmentThumb} style={{ translate: `${at * 100}% 0` }} aria-hidden="true" />
    {TABS.map(t => <button key={t.id} type="button" role="tab" id={`${id}-${t.id}`} aria-selected={t.id === value} aria-controls={`${id}-${t.id === 'rates' ? 'rates' : 'transfers'}-panel`} onClick={() => onChange(t.id)}><span data-text={t.label}>{t.label}</span><span data-short data-text={t.short}>{t.short}</span></button>)}
  </div>;
}

function CountrySelect({ value, onChange, tab }) {
  return <label className={x.country}>
    <span>{tab === 'send' ? 'საიდან აგზავნი' : 'სად იღებ'}</span>
    <select value={value} onChange={e => onChange(e.target.value)}>
      {transferCountries.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
    </select>
  </label>;
}

function Facts({ tab, c, plain = false }) {
  const t = transferTabs.find(v => v.id === tab);
  return <dl className={x.transferFacts}>
    <div><dt>სისტემები</dt><dd>{plain ? c.systems.join(' · ') : <ul className={x.systems}>{c.systems.map(s => <li key={s}>{s}</li>)}</ul>}</dd></div>
    <div><dt>ვალუტა</dt><dd>{c.currencies.join(', ')}{tab === 'send' ? ' · მიიღებენ ლარშიც' : ''}</dd></div>
    <div><dt>{t.receiveLabel}</dt><dd><ul className={x.ways}>{t.receive.map(r => <li key={r}>{r}</li>)}</ul></dd></div>
    <div><dt>საკომისიო</dt><dd>{c.fee[tab]}</dd></div>
  </dl>;
}

/* A — the first draft: direction and country on top, one panel below. */
function Panel() {
  const tab = useContext(Direction);
  const [country, setCountry] = useState(transferCountries[0].id);
  const c = transferCountries.find(v => v.id === country);
  return <div className={x.transfers}>
    <div className={x.transferBar}><CountrySelect value={country} onChange={setCountry} tab={tab} /></div>
    <div className={x.transferPanel}><Facts tab={tab} c={c} /></div>
    <Note />
  </div>;
}

/* C — countries as a list with flags on the left, the answer beside it. One click per country, no dropdown. */
function Countries() {
  const tab = useContext(Direction);
  const [country, setCountry] = useState(transferCountries[0].id);
  const c = transferCountries.find(v => v.id === country);
  return <div className={x.transfers}>
    <div className={x.countryLayout}>
      <div className={x.countryList} role="radiogroup" aria-label={tab === 'send' ? 'საიდან აგზავნი' : 'სად იღებ'}>
        {transferCountries.map(v => <button key={v.id} type="button" role="radio" aria-checked={v.id === country} onClick={() => setCountry(v.id)}><Flag id={v.id} />{v.name}</button>)}
      </div>
      <div className={x.countryAnswer}>
        <h3><Flag id={c.id} />{tab === 'send' ? `${c.name} → საქართველო` : `საქართველო → ${c.name}`}</h3>
        <Facts tab={tab} c={c} plain />
      </div>
    </div>
    <Note />
  </div>;
}

/* D — start from the amount: how much arrives, at today's Mycredo rate (rates section data). The line
   under the number says what it assumes; the bank still has to confirm what the services themselves pay out. */
const IN = { USD: 'დოლარში', EUR: 'ევროში', GBP: 'ფუნტში' };
const RATE = Object.fromEntries(currencies.map(c => [c.code, c]));
const money = (v, d = 2) => Number.isFinite(v) ? v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/[,.]/g, ch => ch === ',' ? ' ' : ',') : '—';
function Estimate() {
  const tab = useContext(Direction);
  const [country, setCountry] = useState(transferCountries[0].id);
  const [amount, setAmount] = useState('200');
  const c = transferCountries.find(v => v.id === country);
  const code = c.currencies[0], r = RATE[code], symbol = r.symbol;
  const n = Number(String(amount).replace(',', '.')) || 0;
  const send = tab === 'send';
  const t = transferTabs.find(v => v.id === tab);
  const result = send ? n * r.mobile.buy : n / r.mobile.sell;
  return <div className={x.transfers}>
    <div className={x.estimate}>
      <div className={x.estimateInputs}>
        <CountrySelect value={country} onChange={setCountry} tab={tab} />
        <label className={x.country}>
          <span>{send ? 'რამდენს აგზავნი' : 'რამდენს გიგზავნიან'}</span>
          <span className={x.amount}><input inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} /><b>{send ? symbol : '₾'}</b></span>
        </label>
      </div>
      <div className={x.estimateResult}>
        <p className={x.resultLabel}>{send ? 'საქართველოში მიიღებენ' : 'მიიღებ'}</p>
        <p className={x.resultBig}>≈ {money(result)} <span>{send ? '₾' : symbol}</span></p>
        <p className={x.resultSub}>{send ? `თუ თანხას Mycredo-ში ${IN[code]} მიიღებენ და იქვე გადაცვლიან, კურსით ${r.mobile.buy.toFixed(4)}. გამგზავნი სისტემის საკომისიო არ შედის.` : `ლარის Mycredo-ში გადაცვლით, კურსით ${r.mobile.sell.toFixed(4)}. გზავნილის საკომისიო არ შედის.`}</p>
        <dl className={x.resultRows}>
          <div><dt>{t.receiveLabel}</dt><dd>{t.receive.map(way => <span key={way}>{way}</span>)}</dd></div>
          <div><dt>სისტემები</dt><dd>{c.systems.join(' · ')}</dd></div>
          <div><dt>საკომისიო</dt><dd>{c.fee[tab]}</dd></div>
        </dl>
      </div>
    </div>
    <Note />
  </div>;
}

/* B, ბადე, the default — every country as a cell of the hairline grid: systems up top, currency and fee at the foot. */
const GlobeIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.5 3.9 5.5 3.9 9s-1.3 6.5-3.9 9c-2.6-2.5-3.9-5.5-3.9-9s1.3-6.5 3.9-9z" /></svg>;
function GridView() {
  const tab = useContext(Direction);
  const [countries, , all, setAll] = useCountries();
  // a fee that is the same everywhere is left to the tariffs link, not repeated in every cell
  const sameFee = transferCountries.every(c => c.fee[tab] === transferCountries[0].fee[tab]);
  return <div className={x.transfers}>
    <div className={x.gridSpace}>
      <Grid cols={4} rows={4}>
        {countries.map(c => <li key={c.id} data-more={!c.top || undefined}><div className={x.gCell} data-compact>
          <span className={x.gTop}><Flag id={c.id} /></span>
          <h3 className={x.gTitle}>{c.name}</h3>
          <p className={x.gText}>{c.systems.map(name => name.replaceAll(' ', '\u00a0')).join(', ')}</p>
          <dl className={x.gPair}>
            <div><dt>ვალუტა</dt><dd>{c.currencies.join(', ')}</dd></div>
            {/* one line, like the currency beside it, so the block is as tall with a fee as without and nothing moves between the tabs */}
            {!sameFee && <div><dt><span className={x.feeFrom}>Mycredo-ს </span>საკომისიო</dt><dd>{c.fee[tab].replace('Mycredo-დან ', '')}</dd></div>}
          </dl>
        </div></li>)}
        <ActionCell key="all" icon={<GlobeIcon />} wide={all} aria-expanded={all} onClick={() => setAll(!all)}
          title={all ? 'ნაკლების ნახვა' : 'ყველა ქვეყანა'}
          text={all ? 'დატოვე მხოლოდ ხშირად გამოყენებული ქვეყნები.' : `კიდევ ${SORTED.length - TOP} ქვეყანა, მათ შორის ესპანეთი და გერმანია.`}
          action={all ? 'დახურვა' : 'ნახვა'} />
      </Grid>
    </div>
  </div>;
}

/* E — every country at once in a table: compare without clicking. */
function Table() {
  const tab = useContext(Direction);
  const [countries, toggle] = useCountries();
  return <div className={x.transfers}>
    <div className={x.tableWrap}>
      <table className={x.table}>
        <thead><tr><th scope="col">ქვეყანა</th><th scope="col">სისტემები</th><th scope="col">ვალუტა</th><th scope="col">საკომისიო</th></tr></thead>
        <tbody>{countries.map(c => <tr key={c.id}>
          <th scope="row"><span className={x.cellCountry}><Flag id={c.id} />{c.name}</span></th>
          <td data-label="სისტემები">{c.systems.join(' · ')}</td>
          <td data-label="ვალუტა">{c.currencies.join(', ')}</td>
          <td data-label="საკომისიო">{c.fee[tab]}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <div className={x.seeAllRow}>{toggle}</div>
    <div className={x.tableFoot}><p>{tab === 'send' ? 'საქართველოში მიიღებენ Mycredo-ში წამებში ან ნაღდად ფილიალში.' : 'მიიღებ სისტემის აგენტთან ან ბანკის ანგარიშზე.'}</p></div>
    <Note />
  </div>;
}

const VARIANTS = [
  { id: 'panel', letter: 'A', label: 'პანელი', Component: Panel },
  { id: 'grid', letter: 'B', label: 'ბადე', Component: GridView },
  { id: 'countries', letter: 'C', label: 'ქვეყნები', Component: Countries },
  { id: 'estimate', letter: 'D', label: 'გამოთვლა', Component: Estimate },
  { id: 'table', letter: 'E', label: 'ცხრილი', Component: Table },
];
// Tabs swap in one frame and the grid stays where it is. When one tab is taller than another, the page below
// glides to its new place along with the thumb instead of jumping; the curve starts softer, as more is moving. Returns a function to call
// right before the switch; it reads the height on screen, so a quick second click carries on from there.
function useGlide(box, key) {
  const from = useRef(null), running = useRef(null);
  useLayoutEffect(() => {
    const el = box.current, start = from.current;
    from.current = null;
    if (start === null) return;
    running.current?.cancel();
    const end = el.getBoundingClientRect().height;
    if (Math.abs(end - start) < 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animation = el.animate([{ height: `${start}px` }, { height: `${end}px` }], { duration: 300, easing: 'cubic-bezier(.25,1,.5,1)' });
    running.current = animation;
    el.dataset.gliding = '';
    // only the latest glide may lift the clipping
    animation.onfinish = animation.oncancel = () => { if (running.current === animation) { running.current = null; delete el.dataset.gliding; } };
  }, [box, key]);
  return () => { from.current = box.current.getBoundingClientRect().height; };
}

export default function Transfers({ initial, initialRates }) {
  const id = useId();
  const [tab, setTab] = useState('send');
  // The direction stays put behind the rates tab; both panels stay mounted, so typed amounts survive a switch.
  const [direction, setDirection] = useState('send');
  const rates = tab === 'rates';
  const panels = useRef(null);
  const beforeSwitch = useGlide(panels, tab);
  function choose(next) {
    if (next === tab) return;
    beforeSwitch();
    setTab(next);
    if (next !== 'rates') setDirection(next);
  }
  return <div className={x.transferFrame}>
    <Tabs value={tab} onChange={choose} id={id} />
    <div ref={panels} className={x.panels}>
    <div id={`${id}-transfers-panel`} role="tabpanel" aria-labelledby={`${id}-${direction}`} hidden={rates}>
      <Direction.Provider value={direction}>
        <SectionVariants name="transfers" label="გზავნილები" variants={VARIANTS} initial={initial} fallback="grid" />
      </Direction.Provider>
    </div>
    <div id={`${id}-rates-panel`} className={x.ratesPanel} role="tabpanel" aria-labelledby={`${id}-rates`} hidden={!rates}>
      <RatesVariants initial={initialRates} />
    </div>
    </div>
    {/* The tab's link sits beside the tabs; on a phone, under the cards */}
    {rates ? <MoreLink href={RATES_URL}>ყველა ვალუტა</MoreLink> : <MoreLink href={TRANSFERS_URL}>ტარიფები და პირობები</MoreLink>}
  </div>;
}
