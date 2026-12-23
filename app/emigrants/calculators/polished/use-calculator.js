'use client';

// What the two polished calculators share: what is picked and typed on each tab, and the answer. Loans and deposits come from
// ../../sections/loans-data.mjs and the rates from ../../rates/rates-data.mjs, the same as everywhere on this page.
import { useState } from 'react';
import { calcLoans } from '../../emigrants-data.mjs';
import { calcCurrencies, convert, currencies, money, rate } from '../../rates/rates-data.mjs';
import { ka, products } from '../../sections/loans-data.mjs';

export const TABS = [{ id: 'loan', label: 'სესხი' }, { id: 'deposit', label: 'ანაბარი' }, { id: 'currency', label: 'ვალუტა' }];
export const SYMBOL = Object.fromEntries(calcCurrencies.map(c => [c.code, c.symbol]));

const percent = v => `${String(v).replace('.', ',')}%`;
// 5 წელი, or 6 თვე where the lengths are not whole years
const length = (m, all) => all.every(n => n % 12 === 0) ? `${m / 12} წელი` : `${m} თვე`;
const byKind = (kind, order) => order.map(id => products.find(p => p.kind === kind && p.id === id));
const names = list => list.map(p => ({ id: p.id, label: p.name }));

// How much the bank lends. The mortgage is counted in dollars and its limits are 10 000 to 500 000 ₾, so they are turned into
// dollars at the official rate and rounded inwards, to hundreds.
const usd = currencies.find(c => c.code === 'USD').official;
const LIMITS = { mortgage: [Math.ceil(10000 / usd / 100) * 100, Math.floor(500000 / usd / 100) * 100], consumer: [500, 150000], credit: [500, 40000] };

const LOANS = byKind('loan', ['mortgage', 'consumer', 'credit']).map(p => ({ ...p, sum: calcLoans.find(l => l.id === p.calc) }));

// Every loan remembers its own amount and length
export function useLoan(first = LOANS[0].id) {
  const [id, setId] = useState(first);
  const [asked, setAsked] = useState(() => Object.fromEntries(LOANS.map(p => [p.id, { amount: p.sum.amount, months: p.sum.months }])));
  const product = LOANS.find(p => p.id === id), { sum } = product, { amount, months } = asked[id];
  const symbol = sum.symbol ?? '₾', m = sum.rate / 1200, [min, max] = LIMITS[id];
  const set = change => setAsked(all => ({ ...all, [id]: { ...all[id], ...change } }));
  // The bank does not lend this much or this little, so there is no sum to show
  const wrong = amount < min || amount > max, shown = v => wrong ? '–' : `${ka(v, 2)} ${symbol}`;
  const payment = amount * m / (1 - (1 + m) ** -months), total = payment * months;
  return {
    products: names(LOANS), product: id, setProduct: setId,
    amountLabel: 'სესხის თანხა', amount, setAmount: v => set({ amount: v }), symbol,
    error: amount > max ? `მაქსიმუმ ${ka(max)} ${symbol}` : `მინიმუმ ${ka(min)} ${symbol}`, wrong, over: amount > max,
    terms: sum.terms.map(t => ({ id: t, label: length(t, sum.terms) })), term: months, setTerm: v => set({ months: v }),
    answer: { label: 'ყოველთვიური შენატანი', value: wrong ? '–' : ka(payment, 2), symbol: wrong ? '' : symbol },
    lines: [['საორიენტაციო განაკვეთი', percent(sum.rate)], ['ეფექტური განაკვეთი', percent(sum.effective)],
      ['სულ პროცენტი', shown(total - amount)], ['სულ დასაფარი', shown(total)]],
    action: { label: 'შეავსე განაცხადი', href: product.apply, target: '_blank', rel: 'noreferrer' },
  };
}

const DEPOSITS = byKind('deposit', ['term', 'growing', 'saving']);
const DEPOSIT_TERMS = [3, 6, 12, 24];

export function useDeposit() {
  const [id, setId] = useState(DEPOSITS[0].id);
  const [amount, setAmount] = useState(10000);
  const [currency, setCurrency] = useState('GEL');
  const [months, setMonths] = useState(12);
  const product = DEPOSITS.find(p => p.id === id), offered = (p, c) => DEPOSIT_TERMS.filter(t => p.calc[c][t]);
  // Euros start at 6 months: a length that is not offered moves to the nearest one that is
  const fit = (p, c) => { if (!p.calc[c][months]) setMonths(offered(p, c)[0]); };
  const symbol = SYMBOL[currency], yearly = product.calc[currency][months], gain = amount * yearly / 100 * months / 12;
  return {
    products: names(DEPOSITS), product: id, setProduct: next => { fit(DEPOSITS.find(p => p.id === next), currency); setId(next); },
    amountLabel: 'ანაბრის თანხა', amount, setAmount, symbol,
    currencies: Object.keys(product.calc), currency, setCurrency: next => { fit(product, next); setCurrency(next); },
    terms: DEPOSIT_TERMS.map(t => ({ id: t, label: `${t} თვე`, off: !product.calc[currency][t] })), term: months, setTerm: setMonths,
    answer: { label: 'სარგებელი', value: ka(gain, 2), symbol },
    lines: [['საორიენტაციო განაკვეთი', percent(yearly)], ['საშუალოდ თვეში', `${ka(gain / months, 2)} ${symbol}`],
      [product.flexible ? `${months} თვეში გექნება` : 'ვადის ბოლოს მიიღებ', `${ka(amount + gain, 2)} ${symbol}`]],
    action: { label: 'გახსენი ანაბარი', href: product.apply, target: '_blank', rel: 'noreferrer' },
  };
}

export function useCurrency() {
  const [amount, setAmount] = useState(1000);
  const [from, setFrom] = useState('EUR');
  const [to, setTo] = useState('GEL');
  const swap = () => { setFrom(to); setTo(from); };
  const mobile = convert(amount, from, to), branch = convert(amount, from, to, 'branch');
  const byCode = Object.fromEntries(currencies.map(c => [c.code, c]));
  const line = from === 'GEL' ? `1 ${to} = ${rate(byCode[to].mobile.sell)} ₾` : to === 'GEL' ? `1 ${from} = ${rate(byCode[from].mobile.buy)} ₾` : `1 ${from} = ${rate(convert(1, from, to))} ${to}`;
  return {
    amountLabel: 'გადასაცვლელი თანხა', amount, setAmount, symbol: SYMBOL[from],
    currencies: calcCurrencies.map(c => c.code), from, to, swap,
    // picking the currency already on the other side swaps the two
    setFrom: code => code === to ? swap() : setFrom(code), setTo: code => code === from ? swap() : setTo(code),
    answer: { label: 'მიიღებ', value: money(mobile), symbol: SYMBOL[to] },
    lines: [['კურსი Mycredo-ში', line], ['ფილიალში მიიღებდი', `${money(branch)} ${SYMBOL[to]}`], ['სხვაობა', `+${money(Math.max(0, mobile - branch))} ${SYMBOL[to]}`, 'up']],
    action: { label: 'გადაცვალე Mycredo-ში', href: '#mycredo' },
  };
}
