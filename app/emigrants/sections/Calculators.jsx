'use client';

// Loan and deposit calculator (spec #8), in the same window as the currency one (rates/RateCalculator.jsx): an amount,
// chips, the answer, three lines and one button. "გამოთვალე" on a product opens it for that product (calc-events.js),
// so there is nothing to choose about the product itself here.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import Button from '../../../components/Button';
import { Cross } from '../../../components/icons';
import r from '../rates/rates.module.css';
import { calcLoans } from '../emigrants-data.mjs';
import { ka, products } from './loans-data.mjs';

const SYMBOL = { GEL: '₾', USD: '$', EUR: '€' };
const DEPOSIT_TERMS = [3, 6, 12, 24];
// Whole years when every choice is one, months otherwise: 5 წელი · 10 წელი, or 3 თვე · 6 თვე.
const termOptions = terms => terms.map(m => ({ id: m, label: terms.every(n => n % 12 === 0) ? `${m / 12} წელი` : `${m} თვე` }));
const percent = v => `${String(v).replace('.', ',')}%`;

// Whole money, grouped while typing (60 000). The caret stays after the digit it was on.
function Amount({ label, symbol, value, onChange }) {
  const id = useId(), input = useRef(null), caret = useRef(null);
  useLayoutEffect(() => {
    if (caret.current == null) return;
    const text = input.current.value;
    let at = 0;
    for (let left = caret.current; left > 0 && at < text.length; at++) if (/\d/.test(text[at])) left--;
    input.current.setSelectionRange(at, at);
    caret.current = null;
  });
  return <label className={r.field} htmlFor={id}>
    <span className={r.fieldLabel}>{label}</span>
    <input ref={input} id={id} inputMode="numeric" autoComplete="off" value={value ? ka(value) : ''} placeholder="0"
      onChange={e => {
        const { value: text, selectionStart } = e.target;
        caret.current = text.slice(0, selectionStart).replace(/\D/g, '').length;
        // A pasted 1,000.50 loses its tetri, not its point.
        onChange(Number(text.replace(/[.,]\d{1,2}$/, '').replace(/\D/g, '').slice(0, 8)));
      }} />
    <span className={r.fieldUnit} aria-hidden="true">{symbol}</span>
  </label>;
}

function Chips({ label, options, value, onChange }) {
  return <div className={r.chips} role="radiogroup" aria-label={label}>
    {options.map(o => <button key={o.id} type="button" role="radio" aria-checked={o.id === value} disabled={o.off} onClick={() => onChange(o.id)}>
      {o.symbol && <span aria-hidden="true">{o.symbol}</span>}<span className={o.symbol ? r.chipCode : undefined}>{o.label}</span>
    </button>)}
  </div>;
}

function Answer({ label, value, symbol, rows, total }) {
  return <>
    <div className={`${r.field} ${r.answer}`} data-readonly>
      <span className={r.fieldLabel}>{label}</span>
      <output aria-live="polite">{value}</output>
      <span className={r.fieldUnit} aria-hidden="true">{symbol}</span>
    </div>
    <dl className={r.summary}>
      {rows.map(([dt, dd]) => <div key={dt}><dt>{dt}</dt><dd>{dd}</dd></div>)}
      <div className={r.summaryWin}><dt>{total[0]}</dt><dd>{total[1]}</dd></div>
    </dl>
  </>;
}

const Cta = ({ href, children }) => <Button className={r.convertCta} href={href} target="_blank" rel="noreferrer">{children}</Button>;

function Loan({ product }) {
  const loan = calcLoans.find(l => l.id === product.calc) ?? calcLoans[0], symbol = loan.symbol ?? '₾';
  const [amount, setAmount] = useState(loan.amount);
  const [months, setMonths] = useState(loan.months);
  const monthly = loan.rate / 100 / 12;
  const payment = amount * monthly / (1 - (1 + monthly) ** -months), total = payment * months;
  return <div className={r.converter}>
    <div className={r.side}>
      <Amount label="სესხის თანხა" symbol={symbol} value={amount} onChange={setAmount} />
      <Chips label="ვადა" options={termOptions(loan.terms)} value={months} onChange={setMonths} />
    </div>
    <Answer label="ყოველთვიური შენატანი" value={ka(payment, 2)} symbol={symbol}
      rows={[['საორიენტაციო განაკვეთი', percent(loan.rate)], ['ეფექტური განაკვეთი', percent(loan.effective)], ['სულ პროცენტი', `${ka(total - amount, 2)} ${symbol}`]]}
      total={['სულ დასაფარი', `${ka(total, 2)} ${symbol}`]} />
    <Cta href={product.apply}>შეავსე განაცხადი</Cta>
  </div>;
}

function Deposit({ product }) {
  const { calc, flexible } = product;
  const [amount, setAmount] = useState(10000);
  const [currency, setCurrency] = useState('GEL');
  const [months, setMonths] = useState(12);
  const symbol = SYMBOL[currency];
  const rate = calc[currency][months];
  // Not every currency has every length (euros start at 6 months): the length moves to the nearest one there is.
  function pickCurrency(next) {
    setCurrency(next);
    if (!calc[next][months]) setMonths(DEPOSIT_TERMS.find(m => calc[next][m]));
  }
  const interest = amount * rate / 100 * months / 12;
  return <div className={r.converter}>
    <div className={r.side}>
      <Amount label="ანაბრის თანხა" symbol={symbol} value={amount} onChange={setAmount} />
      <Chips label="ვალუტა" options={Object.keys(calc).map(c => ({ id: c, label: c, symbol: SYMBOL[c] }))} value={currency} onChange={pickCurrency} />
      <Chips label="ვადა" options={termOptions(DEPOSIT_TERMS).map(o => ({ ...o, off: !calc[currency][o.id] }))} value={months} onChange={setMonths} />
    </div>
    <Answer label="სარგებელი" value={ka(interest, 2)} symbol={symbol}
      rows={[['საორიენტაციო განაკვეთი', percent(rate)], ['საშუალოდ თვეში', `${ka(interest / months, 2)} ${symbol}`]]}
      total={[flexible ? `${months} თვეში გექნება` : 'ვადის ბოლოს მიიღებ', `${ka(amount + interest, 2)} ${symbol}`]} />
    <Cta href={product.apply}>გახსენი ანაბარი</Cta>
  </div>;
}

const FORMS = { loan: Loan, deposit: Deposit };

export default function CalculatorDialog() {
  const dialog = useRef(null);
  // `at` starts each opening fresh.
  const [shown, setShown] = useState({ product: products[0], at: 0 });
  useEffect(() => {
    const listeners = Object.keys(FORMS).map(kind => [`emigrants:${kind}`, ({ detail }) => {
      if (dialog.current.open) return;
      setShown({ product: detail ?? products.find(p => p.kind === kind), at: Date.now() });
      document.documentElement.style.overflow = 'hidden';
      dialog.current.showModal();
    }]);
    listeners.forEach(l => window.addEventListener(...l));
    return () => listeners.forEach(l => window.removeEventListener(...l));
  }, []);
  const close = () => dialog.current.close();
  const Form = FORMS[shown.product.kind];
  return <dialog ref={dialog} className={r.dialog} aria-labelledby="calc-title"
    onClick={e => { if (e.target === e.currentTarget) close(); }}
    onClose={() => { document.documentElement.style.overflow = ''; }}>
    <div className={r.dialogInner}>
      <div className={r.dialogHead}>
        <h2 id="calc-title">{shown.product.name}</h2>
        <button type="button" className={r.dialogClose} onClick={close} aria-label="დახურვა"><Cross /></button>
      </div>
      <Form key={shown.at} product={shown.product} />
    </div>
  </dialog>;
}
