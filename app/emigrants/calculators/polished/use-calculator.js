'use client';

// What the calculators share: what is picked and typed on each tab, and the answer. Loans and deposits come from
// ../../sections/loans-data.mjs and the rates from ../../rates/rates-data.mjs, the same as everywhere on this page.
import { useState } from 'react';
import { calcLoans, TRANSFERS_URL, transferCountries } from '../../emigrants-data.mjs';
import { calcCurrencies, convert, currencies, money, rate } from '../../rates/rates-data.mjs';
import { ka, products } from '../../sections/loans-data.mjs';

export const TABS = [{ id: 'loan', label: 'სესხი' }, { id: 'deposit', label: 'ანაბარი' }, { id: 'currency', label: 'ვალუტა' }];
// The emigrants' own row: the bank's five (23 Dec 2026), and the deposit that was here before
export const EMIGRANT_TABS = [{ id: 'mortgage', label: 'იპოთეკური სესხი' }, { id: 'consumer', label: 'სამომხმარებლო სესხი' }, { id: 'deposit', label: 'ანაბარი' },
  { id: 'goal', label: 'გაზომე შენი მიზანი' }, { id: 'transfer', label: 'გზავნილი' }, { id: 'currency', label: 'ვალუტის კონვერტაცია' }];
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

// Every loan remembers its own amount and length. `only`: the ones to choose from; with a single one there is nothing to choose
export function useLoan(first = LOANS[0].id, only) {
  const [id, setId] = useState(first);
  const [asked, setAsked] = useState(() => Object.fromEntries(LOANS.map(p => [p.id, { amount: p.sum.amount, months: p.sum.months }])));
  const product = LOANS.find(p => p.id === id), { sum } = product, { amount, months } = asked[id];
  const symbol = sum.symbol ?? '₾', m = sum.rate / 1200, [min, max] = LIMITS[id];
  const set = change => setAsked(all => ({ ...all, [id]: { ...all[id], ...change } }));
  // The bank does not lend this much or this little, so there is no sum to show
  const wrong = amount < min || amount > max;
  const payment = amount * m / (1 - (1 + m) ** -months);
  return {
    products: only?.length === 1 ? null : names(LOANS.filter(p => !only || only.includes(p.id))), productLabel: 'სესხი', product: id, setProduct: setId,
    amountLabel: 'სესხის თანხა', amount, setAmount: v => set({ amount: v }), symbol,
    error: amount > max ? `მაქსიმუმ ${ka(max)} ${symbol}` : `მინიმუმ ${ka(min)} ${symbol}`, wrong, over: amount > max,
    terms: sum.terms.map(t => ({ id: t, label: length(t, sum.terms) })), term: months, setTerm: v => set({ months: v }),
    payment: wrong ? '–' : ka(payment, 2),
    rates: { rate: percent(sum.rate), effective: percent(sum.effective) },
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
    products: names(DEPOSITS), productLabel: 'ანაბარი', product: id, setProduct: next => { fit(DEPOSITS.find(p => p.id === next), currency); setId(next); },
    amountLabel: 'ანაბრის თანხა', amount, setAmount, symbol,
    currencies: Object.keys(product.calc), currency, setCurrency: next => { fit(product, next); setCurrency(next); },
    terms: DEPOSIT_TERMS.map(t => ({ id: t, label: `${t} თვე`, off: !product.calc[currency][t] })), term: months, setTerm: setMonths,
    answer: { label: 'სარგებელი', value: ka(gain, 2), symbol },
    lines: [['საორიენტაციო განაკვეთი', percent(yearly)], ['საშუალოდ თვეში', `${ka(gain / months, 2)} ${symbol}`],
      [product.flexible ? `${months} თვეში გექნება` : 'ვადის ბოლოს მიიღებ', `${ka(amount + gain, 2)} ${symbol}`]],
    action: { label: 'გახსენი ანაბარი', href: product.apply, target: '_blank', rel: 'noreferrer' },
  };
}

// How much to put aside every month to have the sum in time, on the growing deposit: money may be added to it, and the interest is
// paid at the end. Each month's money goes in at the month's start and earns until the end.
const GROWING = products.find(p => p.id === 'growing');
export function useGoal() {
  const [amount, setAmount] = useState(10000);
  const [currency, setCurrency] = useState('GEL');
  const [months, setMonths] = useState(12);
  const symbol = SYMBOL[currency], offered = c => DEPOSIT_TERMS.filter(t => GROWING.calc[c][t]), yearly = GROWING.calc[currency][months];
  const monthly = amount / (months + yearly / 1200 * months * (months + 1) / 2), own = monthly * months;
  return {
    amountLabel: 'სასურველი თანხა', amount, setAmount, symbol,
    currencies: Object.keys(GROWING.calc), currency, setCurrency: next => { if (!GROWING.calc[next][months]) setMonths(offered(next)[0]); setCurrency(next); },
    terms: DEPOSIT_TERMS.map(t => ({ id: t, label: `${t} თვე`, off: !GROWING.calc[currency][t] })), term: months, setTerm: setMonths,
    answer: { label: 'ყოველთვიურად შეიტან', value: ka(monthly, 2), symbol },
    lines: [['საორიენტაციო განაკვეთი', percent(yearly)], ['სულ შეიტან', `${ka(own, 2)} ${symbol}`], ['სარგებელი', `${ka(amount - own, 2)} ${symbol}`]],
    action: { label: 'გახსენი ანაბარი', href: GROWING.apply, target: '_blank', rel: 'noreferrer' },
  };
}

// Money sent home: what it comes to in lari at the Mycredo rate. The sender pays the system's own fee, which depends on the country
// and the sum, so it is named and not counted. Countries and systems are the ones of the transfers section.
const SENDERS = [...transferCountries.filter(c => c.top), ...transferCountries.filter(c => !c.top)];
export function useTransfer() {
  const [id, setId] = useState(SENDERS[0].id);
  const [amount, setAmount] = useState(500);
  const [currency, setCurrency] = useState(SENDERS[0].currencies[0]);
  const country = SENDERS.find(c => c.id === id);
  return {
    products: SENDERS.map(c => ({ id: c.id, label: c.name })), productLabel: 'საიდან აგზავნი', flags: true, product: id,
    setProduct: next => { const { currencies: known } = SENDERS.find(c => c.id === next); if (!known.includes(currency)) setCurrency(known[0]); setId(next); },
    amountLabel: 'გასაგზავნი თანხა', amount, setAmount, symbol: SYMBOL[currency],
    currencies: country.currencies.length > 1 ? country.currencies : null, currency, setCurrency,
    answer: { label: 'საქართველოში მიიღებენ', value: money(convert(amount, currency, 'GEL')), symbol: '₾' },
    lines: [['კურსი Mycredo-ში', `1 ${currency} = ${rate(convert(1, currency, 'GEL'))} ₾`], ['სისტემა', country.systems.map(name => name.replaceAll(' ', '\u00a0')).join(', '), 'words'], ['გაგზავნის საკომისიო', 'სისტემის ტარიფით']],
    action: { label: 'გზავნილების პირობები', href: TRANSFERS_URL, target: '_blank', rel: 'noreferrer' },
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
