// Lari per one unit, on 16 December 2026. Swap for the live feed later.
// `official`: the National Bank's rate and how it moved (nbg.gov.ge). `mobile`: Credo's rate (credobank.ge/currency).
// Stand-ins: the pound's buy and sell, as the bank does not publish them, and every `branch`, the counter's rate in the calculator.
export const UPDATED = '16.12.2026';
export const RATES_URL = 'https://credobank.ge/currency';

export const currencies = [
  { code: 'USD', name: 'აშშ დოლარი', symbol: '$', flag: '/assets/globe/flags/us.svg', official: 2.5867, change: -0.0003, mobile: { buy: 2.582, sell: 2.596 }, branch: { buy: 2.578, sell: 2.6 } },
  { code: 'EUR', name: 'ევრო', symbol: '€', flag: '/assets/emigrants/flag-eu.svg', official: 2.7789, change: -0.0055, mobile: { buy: 2.735, sell: 2.807 }, branch: { buy: 2.73, sell: 2.812 } },
  { code: 'GBP', name: 'გირვანქა სტერლინგი', symbol: '£', flag: '/assets/globe/flags/gb.svg', official: 3.3208, change: -0.0149, mobile: { buy: 3.274, sell: 3.362 }, branch: { buy: 3.269, sell: 3.367 } },
];

export const GEL = { code: 'GEL', name: 'ლარი', symbol: '₾' };
export const calcCurrencies = [GEL, ...currencies];
const byCode = Object.fromEntries(currencies.map(c => [c.code, c]));

/* The bank buys what you hand over and sells what you take. A cross pair goes
   through lari: amount × buy(from) ÷ sell(to). */
export function convert(amount, from, to, channel = 'mobile') {
  if (!Number.isFinite(amount)) return NaN;
  if (from === to) return amount;
  const lari = from === 'GEL' ? amount : amount * byCode[from][channel].buy;
  return to === 'GEL' ? lari : lari / byCode[to][channel].sell;
}

// Georgian: 1 234,56. `en` keeps the English 1,234.56 for /expats.
const local = (text, en) => en ? text : text.replace(/[,.]/g, ch => ch === ',' ? ' ' : ',');
export const rate = (value, en) => local(value.toFixed(4), en);
export const money = (value, en) => Number.isFinite(value)
  ? local(value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), en)
  : '—';
export const signed = value => `${value > 0 ? '+' : value < 0 ? '−' : ''}${rate(Math.abs(value))}`;
