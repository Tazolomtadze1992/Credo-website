'use client';

// Money transfers (spec #4) in four designs for review (?transfers=…). Each picks a direction and shows a country's
// systems, currencies, how the money arrives, the fee and the terms. Systems and fees are placeholders.
import { useId, useState } from 'react';
import { TRANSFERS_URL, transferCountries, transferTabs } from '../emigrants-data.mjs';
import { currencies } from '../rates/rates-data.mjs';
import Grid, { Index } from './grid';
import SectionVariants from './variant-dock';
import x from './sections.module.css';

const FLAG = { gr: '/assets/emigrants/flag-gr.svg', it: 1, es: 1, de: 1, fr: 1, gb: 1, tr: 1, us: 1 };
function Flag({ id }) {
  const src = FLAG[id] === 1 ? `/assets/globe/flags/${id}.svg` : FLAG[id];
  return src ? <img className={x.flag} src={src} alt="" width="22" height="15" /> : <span className={x.flag} data-empty aria-hidden="true">{id.toUpperCase()}</span>;
}
const Note = () => <p className={x.placeholder}>სისტემები და საკომისიოები საორიენტაციოა და ქვეყნისა და თანხის მიხედვით იცვლება.</p>;

function Direction({ value, onChange, panelId }) {
  const id = useId();
  const at = transferTabs.findIndex(t => t.id === value);
  return <div className={x.segment} role="tablist" aria-label="გზავნილის მიმართულება">
    <i className={x.segmentThumb} style={{ translate: `${at * 100}% 0` }} aria-hidden="true" />
    {transferTabs.map(t => <button key={t.id} type="button" role="tab" id={`${id}-${t.id}`} aria-selected={t.id === value} aria-controls={panelId} onClick={() => onChange(t.id)}>{t.label}</button>)}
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
const Terms = () => <a className={x.link} href={TRANSFERS_URL} target="_blank" rel="noreferrer">ტარიფები და პირობები</a>;

/* A — the first draft: direction and country on top, one panel below. */
function Panel() {
  const [tab, setTab] = useState('send');
  const [country, setCountry] = useState(transferCountries[0].id);
  const panelId = useId();
  const c = transferCountries.find(v => v.id === country);
  return <div className={x.transfers}>
    <div className={x.transferBar}><Direction value={tab} onChange={setTab} panelId={panelId} /><CountrySelect value={country} onChange={setCountry} tab={tab} /></div>
    <div className={x.transferPanel} id={panelId} role="tabpanel"><Facts tab={tab} c={c} /><div className={x.transferFoot}><Terms /></div></div>
    <Note />
  </div>;
}

/* C — countries as a list with flags on the left, the answer beside it. One click per country, no dropdown. */
function Countries() {
  const [tab, setTab] = useState('send');
  const [country, setCountry] = useState(transferCountries[0].id);
  const panelId = useId();
  const c = transferCountries.find(v => v.id === country);
  return <div className={x.transfers}>
    <Direction value={tab} onChange={setTab} panelId={panelId} />
    <div className={x.countryLayout}>
      <div className={x.countryList} role="radiogroup" aria-label={tab === 'send' ? 'საიდან აგზავნი' : 'სად იღებ'}>
        {transferCountries.map(v => <button key={v.id} type="button" role="radio" aria-checked={v.id === country} onClick={() => setCountry(v.id)}><Flag id={v.id} />{v.name}</button>)}
      </div>
      <div className={x.countryAnswer} id={panelId} role="tabpanel">
        <h3><Flag id={c.id} />{tab === 'send' ? `${c.name} → საქართველო` : `საქართველო → ${c.name}`}</h3>
        <Facts tab={tab} c={c} plain />
        <div className={x.transferFoot}><Terms /></div>
      </div>
    </div>
    <Note />
  </div>;
}

/* D — start from the amount: how much arrives, at today's Mycredo rate (rates section data). */
const RATE = Object.fromEntries(currencies.map(c => [c.code, c]));
const money = (v, d = 2) => Number.isFinite(v) ? v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/[,.]/g, ch => ch === ',' ? ' ' : ',') : '—';
function Estimate() {
  const [tab, setTab] = useState('send');
  const [country, setCountry] = useState(transferCountries[0].id);
  const [amount, setAmount] = useState('200');
  const panelId = useId();
  const c = transferCountries.find(v => v.id === country);
  const code = c.currencies[0], r = RATE[code], symbol = r.symbol;
  const n = Number(String(amount).replace(',', '.')) || 0;
  const send = tab === 'send';
  const result = send ? n * r.mobile.buy : n / r.mobile.sell;
  return <div className={x.transfers}>
    <Direction value={tab} onChange={setTab} panelId={panelId} />
    <div className={x.estimate} id={panelId} role="tabpanel">
      <div className={x.estimateInputs}>
        <CountrySelect value={country} onChange={setCountry} tab={tab} />
        <label className={x.country}>
          <span>{send ? 'რამდენს აგზავნი' : 'რამდენს გიგზავნიან'}</span>
          <span className={x.amount}><input inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} /><b>{send ? symbol : '₾'}</b></span>
        </label>
      </div>
      <div className={x.estimateResult}>
        <p className={x.resultLabel}>{send ? 'საქართველოში მიიღებენ' : `${c.name}-ში მიიღებ`}</p>
        <p className={x.resultBig}>≈ {money(result)} <span>{send ? '₾' : symbol}</span></p>
        <p className={x.resultSub}>{send ? `ან ${money(n)} ${symbol} ვალუტაში · კურსი ${r.mobile.buy.toFixed(4)} (Mycredo)` : `კურსი ${r.mobile.sell.toFixed(4)} (Mycredo)`}</p>
        <dl className={x.resultRows}>
          <div><dt>სისტემები</dt><dd>{c.systems.join(' · ')}</dd></div>
          <div><dt>საკომისიო</dt><dd>{c.fee[tab]}</dd></div>
        </dl>
        <Terms />
      </div>
    </div>
    <Note />
  </div>;
}

/* B, ბადე — every country as a cell of the hairline grid: systems up top, currency and fee at the foot. */
function GridView() {
  const [tab, setTab] = useState('send');
  const panelId = useId();
  const t = transferTabs.find(v => v.id === tab);
  // the same fee everywhere is said once under the grid, not nine times
  const fee = transferCountries.every(c => c.fee[tab] === transferCountries[0].fee[tab]) ? transferCountries[0].fee[tab] : null;
  return <div className={x.transfers}>
    <Direction value={tab} onChange={setTab} panelId={panelId} />
    <div className={x.gridSpace} id={panelId} role="tabpanel">
      <Grid cols={3} rows={4}>
        {transferCountries.map((c, i) => <li key={c.id}><div className={x.gCell}>
          <span className={x.gTop}><Flag id={c.id} /><Index n={i + 1} /></span>
          <h3 className={x.gTitle}>{tab === 'send' ? `${c.name} → საქართველო` : `საქართველო → ${c.name}`}</h3>
          <p className={x.gText}>{c.systems.join(' · ')}</p>
          <dl className={x.gPair}>
            <div><dt>ვალუტა</dt><dd>{c.currencies.join(', ')}</dd></div>
            {!fee && <div><dt>საკომისიო</dt><dd data-small>{c.fee[tab]}</dd></div>}
          </dl>
        </div></li>)}
      </Grid>
    </div>
    <div className={x.tableFoot}><p>{fee && <>საკომისიო: {fee}. </>}{t.receiveLabel}: {t.receive.join('; ')}.</p><Terms /></div>
    <Note />
  </div>;
}

/* E — every country at once in a table: compare without clicking. */
function Table() {
  const [tab, setTab] = useState('send');
  const panelId = useId();
  return <div className={x.transfers}>
    <Direction value={tab} onChange={setTab} panelId={panelId} />
    <div className={x.tableWrap} id={panelId} role="tabpanel">
      <table className={x.table}>
        <thead><tr><th scope="col">ქვეყანა</th><th scope="col">სისტემები</th><th scope="col">ვალუტა</th><th scope="col">საკომისიო</th></tr></thead>
        <tbody>{transferCountries.map(c => <tr key={c.id}>
          <th scope="row"><span className={x.cellCountry}><Flag id={c.id} />{c.name}</span></th>
          <td data-label="სისტემები">{c.systems.join(' · ')}</td>
          <td data-label="ვალუტა">{c.currencies.join(', ')}</td>
          <td data-label="საკომისიო">{c.fee[tab]}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <div className={x.tableFoot}><p>{tab === 'send' ? 'საქართველოში მიიღებენ Mycredo-ში წამებში ან ნაღდად ფილიალში.' : 'მიიღებ სისტემის აგენტთან ან ბანკის ანგარიშზე.'}</p><Terms /></div>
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
export default function Transfers({ initial }) {
  return <SectionVariants name="transfers" label="გზავნილები" variants={VARIANTS} initial={initial} />;
}
