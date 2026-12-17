'use client';

import { useEffect, useId, useState } from 'react';
import { Converter } from '../../emigrants/rates/RateCalculator';
import { LOAN_FORM_URL, depositRates, loanOffers } from '../expats-data.mjs';
import x from './sections.module.css';

const external = { target: '_blank', rel: 'noreferrer' };
// Always formatted as en-US, then mapped, so the server and the browser agree (Node may lack Georgian ICU data).
// 'ka' writes 1 799,45: a space between thousands, a comma before decimals.
const fmt = (v, d = 2, locale = 'en') => {
  if (!Number.isFinite(v)) return '—';
  const en = v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  return locale === 'ka' ? en.replace(/[,.]/g, ch => ch === ',' ? '\u00a0' : ',') : en;
};
const num = v => parseFloat(String(v).replace(/,/g, ''));
const TAB_IDS = ['loan', 'deposit', 'exchange'];

// English for /expats (the default); /emigrants passes Georgian copy and its own loans, rates and links.
export const EN = {
  tabs: { loan: 'Loan', deposit: 'Deposit', exchange: 'Currency exchange' }, tablist: 'Calculator',
  loanType: 'Loan type', custom: 'Custom', loanAmount: 'Loan amount', term: 'Term',
  years: n => `${n} years`, months: n => `${n} months`,
  rate: 'Annual interest rate', loanRateHint: 'Type the rate you were offered to compare.',
  monthly: 'Monthly payment', principal: 'Loan amount', interest: 'Total interest', repay: 'Total to repay',
  applyLoan: 'Apply for a loan', loanNote: 'Illustrative calculation. Your rate depends on the product and your profile.',
  currency: 'Currency', depositAmount: 'Deposit amount', depositRateHint: 'Pre-filled with an example rate; change it to compare.',
  earn: 'You earn', deposit: 'Deposit', perMonth: 'Per month, on average', atEnd: 'At the end of the term',
  openDeposit: 'Open a deposit', depositNote: 'Illustrative rates, before tax. Actual rates depend on the deposit type.',
  locale: 'en',
  exchange: { amount: 'You exchange', fromGroup: 'Currency you have', swap: 'Swap currencies', receive: 'You get', toGroup: 'Currency you want', rate: 'Rate in Mycredo', branch: 'At a branch you’d get', mobile: 'In Mycredo you get', cta: 'Exchange in Mycredo', href: 'https://apps.apple.com/ge/app/mycredo-mobile-banking/id1535238816' },
};
const EXPATS = { loans: loanOffers.map(o => ({ ...o, label: o.label.replace(' loan', '') })), depositRates, loanUrl: LOAN_FORM_URL, depositUrl: 'https://credobank.ge/en/products/deposits?filter=expats', events: 'expats' };

function Field({ label, suffix, value, onChange, hint }) {
  const id = useId();
  return <label className={x.field} htmlFor={id}>
    <span className={x.fieldLabel}>{label}</span>
    <span className={x.inputShell}>
      <input id={id} inputMode="decimal" autoComplete="off" value={value} onChange={e => onChange(e.target.value.replace(/[^\d.,]/g, ''))} />
      <span className={x.suffix}>{suffix}</span>
    </span>
    {hint && <span className={x.hint}>{hint}</span>}
  </label>;
}

function Range({ label, value, min, max, step, onChange, format }) {
  const id = useId();
  const pct = (value - min) / (max - min) * 100;
  return <label className={x.field} htmlFor={id}>
    <span className={x.fieldLabel}>{label}<b>{format(value)}</b></span>
    <input id={id} className={x.range} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} style={{ '--p': `${pct}%` }} />
  </label>;
}

function Chips({ label, options, value, onChange }) {
  return <div className={x.chips} role="radiogroup" aria-label={label}>
    {options.map(o => <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)}>{o.label}</button>)}
  </div>;
}

/* Annuity loan: the expats team asked for an editable rate (%) so people can
   check an offer against what they were quoted elsewhere. */
function Loan({ preset, t, data }) {
  const loanOffers = data.loans, f = (v, d) => fmt(v, d, t.locale);
  const [kind, setKind] = useState(loanOffers[0].id);
  const [amount, setAmount] = useState(String(loanOffers[0].amount));
  const [months, setMonths] = useState(loanOffers[0].months);
  const [rate, setRate] = useState(String(loanOffers[0].rate));
  const [symbol, setSymbol] = useState(loanOffers[0].symbol ?? '₾'); // the currency of the last loan picked
  function pick(id) {
    setKind(id);
    const offer = loanOffers.find(o => o.id === id);
    if (!offer) return;
    setAmount(String(offer.amount)); setMonths(offer.months); setRate(String(offer.rate)); setSymbol(offer.symbol ?? '₾');
  }
  useEffect(() => { if (preset) pick(preset.id); }, [preset]);
  const P = num(amount), r = num(rate) / 100 / 12;
  const payment = r > 0 ? P * r / (1 - (1 + r) ** -months) : P / months;
  const total = payment * months, interest = total - P;
  const share = Number.isFinite(interest) && total > 0 ? interest / total * 100 : 0;
  return <div className={x.calcGrid}>
    <div className={x.calcInputs}>
      <Chips label={t.loanType} value={kind} onChange={pick} options={[...loanOffers.map(o => ({ id: o.id, label: o.label })), { id: 'custom', label: t.custom }]} />
      <Field label={t.loanAmount} suffix={symbol} value={amount} onChange={v => { setAmount(v); setKind('custom'); }} />
      <Range label={t.term} value={months} min={6} max={300} step={6} onChange={v => { setMonths(v); setKind('custom'); }} format={m => m >= 24 ? t.years((m / 12).toFixed(m % 12 ? 1 : 0)) : t.months(m)} />
      <Field label={t.rate} suffix="%" value={rate} onChange={v => { setRate(v); setKind('custom'); }} hint={t.loanRateHint} />
    </div>
    <div className={x.calcResult}>
      <p className={x.resultLabel}>{t.monthly}</p>
      <p className={x.resultBig}>{f(payment)} <span>{symbol}</span></p>
      <div className={x.split} aria-hidden="true"><i style={{ width: `${100 - share}%` }} /><i style={{ width: `${share}%` }} /></div>
      <dl className={x.resultList}>
        <div><dt><i data-dot="principal" />{t.principal}</dt><dd>{f(P, 0)} {symbol}</dd></div>
        <div><dt><i data-dot="interest" />{t.interest}</dt><dd>{f(interest)} {symbol}</dd></div>
        <div><dt>{t.repay}</dt><dd>{f(total)} {symbol}</dd></div>
      </dl>
      <a className={`action ${x.resultCta}`} href={data.loanUrl} {...external}>{t.applyLoan}</a>
      <p className={x.note}>{t.loanNote}</p>
    </div>
  </div>;
}

const TERMS = [3, 6, 12, 24];
// A card can ask for a length in between (17 months); it joins the list while it is chosen.
const withTerm = m => TERMS.includes(m) ? TERMS : [...TERMS, m].sort((a, b) => a - b);
function Deposit({ preset, t, data }) {
  const depositRates = data.depositRates, f = (v, d) => fmt(v, d, t.locale);
  const [currency, setCurrency] = useState('GEL');
  const [amount, setAmount] = useState('10000');
  const [months, setMonths] = useState(12);
  const [rate, setRate] = useState(String(depositRates.GEL));
  // A deposit card's "calculate" button can pick the currency, term and rate.
  useEffect(() => {
    if (!preset) return;
    if (preset.currency) setCurrency(preset.currency);
    if (preset.months) setMonths(preset.months);
    setRate(String(preset.rate ?? depositRates[preset.currency ?? 'GEL']));
  }, [preset]); // eslint-disable-line react-hooks/exhaustive-deps
  const symbol = { GEL: '₾', USD: '$', EUR: '€' }[currency];
  const P = num(amount), interest = P * num(rate) / 100 * months / 12;
  return <div className={x.calcGrid}>
    <div className={x.calcInputs}>
      <Chips label={t.currency} value={currency} onChange={c => { setCurrency(c); setRate(String(depositRates[c])); }} options={Object.keys(depositRates).map(c => ({ id: c, label: c }))} />
      <Field label={t.depositAmount} suffix={symbol} value={amount} onChange={setAmount} />
      <div className={x.field}>
        <span className={x.fieldLabel}>{t.term}</span>
        <Chips label={t.term} value={months} onChange={setMonths} options={withTerm(months).map(n => ({ id: n, label: t.months(n) }))} />
      </div>
      <Field label={t.rate} suffix="%" value={rate} onChange={setRate} hint={t.depositRateHint} />
    </div>
    <div className={x.calcResult}>
      <p className={x.resultLabel}>{t.earn}</p>
      <p className={x.resultBig}>+{f(interest)} <span>{symbol}</span></p>
      <div className={x.growth} aria-hidden="true">
        {Array.from({ length: months }, (_, i) => <i key={`${months}-${i}`} style={{ height: `${55 + (i + 1) / months * 45}%`, animationDelay: `${i * 18}ms` }} />)}
      </div>
      <dl className={x.resultList}>
        <div><dt>{t.deposit}</dt><dd>{f(P, 0)} {symbol}</dd></div>
        <div><dt>{t.perMonth}</dt><dd>{f(interest / months)} {symbol}</dd></div>
        <div><dt>{t.atEnd}</dt><dd>{f(P + interest)} {symbol}</dd></div>
      </dl>
      <a className={`action ${x.resultCta}`} href={data.depositUrl} {...external}>{t.openDeposit}</a>
      <p className={x.note}>{t.depositNote}</p>
    </div>
  </div>;
}

// Other blocks open it on a tab with window events: `${events}:loan` (detail: loan id), `${events}:deposit`
// (detail: { currency, months, rate }) and `${events}:tab` (detail: tab id).
// `tabs` limits the tabs; `bare` drops the card frame, for use inside a dialog.
export default function Calculators({ copy = EN, data = EXPATS, tabs = TAB_IDS, bare }) {
  const t = copy, events = data.events;
  const [tab, setTab] = useState('loan');
  const [preset, setPreset] = useState(null);
  const [depositPreset, setDepositPreset] = useState(null);
  useEffect(() => {
    const onLoan = e => { setTab('loan'); setPreset({ id: e.detail, at: Date.now() }); };
    const onDeposit = e => { setTab('deposit'); setDepositPreset({ ...e.detail, at: Date.now() }); };
    const onTab = e => { if (TAB_IDS.includes(e.detail)) setTab(e.detail); };
    window.addEventListener(`${events}:loan`, onLoan);
    window.addEventListener(`${events}:deposit`, onDeposit);
    window.addEventListener(`${events}:tab`, onTab);
    return () => {
      window.removeEventListener(`${events}:loan`, onLoan);
      window.removeEventListener(`${events}:deposit`, onDeposit);
      window.removeEventListener(`${events}:tab`, onTab);
    };
  }, [events]);
  const at = tabs.indexOf(tab);
  return <div className={x.calc} data-bare={bare || undefined} style={{ '--tabs': tabs.length }}>
    <div className={x.tabs} role="tablist" aria-label={t.tablist}>
      <i className={x.tabThumb} style={{ translate: `${at * 100}% 0` }} aria-hidden="true" />
      {tabs.map(id => <button key={id} type="button" role="tab" id={`calc-tab-${id}`} aria-selected={id === tab} aria-controls="calc-panel" onClick={() => setTab(id)}>{t.tabs[id]}</button>)}
    </div>
    <div className={x.calcPanel} id="calc-panel" role="tabpanel" aria-labelledby={`calc-tab-${tab}`} key={tab}>
      {tab === 'loan' && <Loan preset={preset} t={t} data={data} />}
      {tab === 'deposit' && <Deposit preset={depositPreset} t={t} data={data} />}
      {tab === 'exchange' && <div className={x.exchange}><Converter en labels={t.exchange} /></div>}
    </div>
  </div>;
}
