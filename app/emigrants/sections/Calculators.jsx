'use client';

// Loan and deposit calculator (spec #8), built as the currency one (rates/RateCalculator.jsx): an amount,
// a switch, the answer, its lines and one button. "გამოთვალე" on a product opens it for that product (calc-events.js),
// so there is nothing to choose about the product itself here.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import Button from '../../../components/Button';
import Field, { FieldBox } from '../../../components/Field';
import { RadioSwitch } from '../../../components/Switch';
import Window from '../../../components/Window';
import { Answer, Ask, Lines } from '../rates/calculator';
import { calcLoans } from '../emigrants-data.mjs';
import { ka, products } from './loans-data.mjs';

const SYMBOL = { GEL: '₾', USD: '$', EUR: '€' };
const DEPOSIT_TERMS = [3, 6, 12, 24];
// Whole years when every choice is one, months otherwise: 5 წელი · 10 წელი, or 3 თვე · 6 თვე.
const termOptions = terms => terms.map(m => ({ id: m, label: terms.every(n => n % 12 === 0) ? `${m / 12} წელი` : `${m} თვე` }));
const percent = v => `${String(v).replace('.', ',')}%`;

// Whole money, grouped while typing (60 000). The caret stays after the digit it was on.
// `error` and `wrong` as in Field.jsx; the rest goes to the input.
export function Amount({ label, symbol, value, onChange, error, wrong, ...rest }) {
  const input = useRef(null), caret = useRef(null);
  useLayoutEffect(() => {
    if (caret.current == null) return;
    const text = input.current.value;
    let at = 0;
    for (let left = caret.current; left > 0 && at < text.length; at++) if (/\d/.test(text[at])) left--;
    input.current.setSelectionRange(at, at);
    caret.current = null;
  });
  return <Field label={label} error={error} wrong={wrong}>{described => <FieldBox large after={symbol}>
    <input ref={input} inputMode="numeric" autoComplete="off" value={value ? ka(value) : ''} placeholder="0" {...described} {...rest}
      onChange={e => {
        const { value: text, selectionStart } = e.target;
        caret.current = text.slice(0, selectionStart).replace(/\D/g, '').length;
        // A pasted 1,000.50 loses its tetri, not its point.
        onChange(Number(text.replace(/[.,]\d{1,2}$/, '').replace(/\D/g, '').slice(0, 8)));
      }} />
  </FieldBox>}</Field>;
}

const Pick = ({ label, ...rest }) => <div role="radiogroup" aria-label={label}><RadioSwitch wide name={useId()} {...rest} /></div>;

function Loan({ product }) {
  const loan = calcLoans.find(l => l.id === product.calc) ?? calcLoans[0], symbol = loan.symbol ?? '₾';
  const [amount, setAmount] = useState(loan.amount);
  const [months, setMonths] = useState(loan.months);
  const monthly = loan.rate / 100 / 12;
  const payment = amount * monthly / (1 - (1 + monthly) ** -months), total = payment * months;
  return <>
    <Ask>
      <Amount label="სესხის თანხა" symbol={symbol} value={amount} onChange={setAmount} />
      <Pick label="ვადა" options={termOptions(loan.terms)} value={months} onChange={setMonths} />
    </Ask>
    <Answer label="ყოველთვიური შენატანი" value={ka(payment, 2)} symbol={symbol} />
    <Lines rows={[['საორიენტაციო განაკვეთი', percent(loan.rate)], ['ეფექტური განაკვეთი', percent(loan.effective)], ['სულ პროცენტი', `${ka(total - amount, 2)} ${symbol}`], ['სულ დასაფარი', `${ka(total, 2)} ${symbol}`, true]]} />
  </>;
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
  return <>
    <Ask>
      <Amount label="ანაბრის თანხა" symbol={symbol} value={amount} onChange={setAmount} />
      <Pick label="ვალუტა" options={Object.keys(calc).map(c => ({ id: c, label: `${SYMBOL[c]} ${c}` }))} value={currency} onChange={pickCurrency} />
      <Pick label="ვადა" options={termOptions(DEPOSIT_TERMS).map(o => ({ ...o, off: !calc[currency][o.id] }))} value={months} onChange={setMonths} />
    </Ask>
    <Answer label="სარგებელი" value={ka(interest, 2)} symbol={symbol} />
    <Lines rows={[['საორიენტაციო განაკვეთი', percent(rate)], ['საშუალოდ თვეში', `${ka(interest / months, 2)} ${symbol}`], [flexible ? `${months} თვეში გექნება` : 'ვადის ბოლოს მიიღებ', `${ka(amount + interest, 2)} ${symbol}`, true]]} />
  </>;
}

const FORMS = { loan: [Loan, 'შეავსე განაცხადი'], deposit: [Deposit, 'გახსენი ანაბარი'] };

export default function CalculatorWindow() {
  const [open, setOpen] = useState(false);
  // `at` starts each opening fresh.
  const [shown, setShown] = useState({ product: products[0], at: 0 });
  useEffect(() => {
    const listeners = Object.keys(FORMS).map(kind => [`emigrants:${kind}`, ({ detail }) => {
      setShown({ product: detail ?? products.find(p => p.kind === kind), at: Date.now() });
      setOpen(true);
    }]);
    listeners.forEach(l => window.addEventListener(...l));
    return () => listeners.forEach(l => window.removeEventListener(...l));
  }, []);
  const { product, at } = shown, [Form, action] = FORMS[product.kind];
  return <Window open={open} onClose={() => setOpen(false)} title={product.name}
    foot={() => <Button href={product.apply} target="_blank" rel="noreferrer">{action}</Button>}>
    <Form key={at} product={product} />
  </Window>;
}
