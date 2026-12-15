// Loans and deposits for emigrants, in the order of the rows. Names and rates are from the product pages on credobank.ge,
// checked 2026-12-15 (deposits opened in Mycredo, interest paid at the end of the term). The bank confirms them before
// launch. Only deposits show a rate: a loan's rate never goes on the page without its effective rate, so it stays on the
// product page. `calc` fills in the calculator window: a loan's id in calcLoans, or a deposit's
// currency, length and rate.
//
// `photo`: stand-ins from Unsplash until the bank sends its own. Each is what the money is for, back home, not a picture of
// banking. All outdoors or in daylight, green and calm, one subject, no printed text. `at` keeps the subject in the crop.
const page = slug => `https://credobank.ge/products/${slug}`;

export const products = [
  // Old houses with carved balconies over the cliff, Tbilisi
  { id: 'mortgage', kind: 'loan', name: 'იპოთეკური სესხი', calc: 'mortgage', href: page('mortgage-loan-emigrants'), photo: '1679663946918-29dbe810caf8', at: '60% 50%' },
  // Grapes in Kakheti: leave it for a year, then harvest
  { id: 'term', kind: 'deposit', name: 'ვადიანი ანაბარი', rate: '10,6%-მდე', calc: { currency: 'GEL', months: 12, rateFor: m => termRate(m) }, href: page('term-deposit-pro'), photo: '1598897893004-df11da13128a', at: '50% 44%' },
  // A child who grows with the deposit
  { id: 'growing', kind: 'deposit', name: 'ზრდადი ანაბარი', rate: '10,55%-მდე', calc: { currency: 'GEL', months: 12, rate: 10 }, href: page('growing-deposit'), photo: '1508767279710-1445ad3b14d6', at: '58% 60%' },
  // A baker with his own oven
  { id: 'credit', kind: 'loan', name: 'საკრედიტო ისტორია', calc: 'credit', href: page('loan-to-improve-your-credit-history?filter=emigrants'), photo: '1560427183-4efd29c38997', at: '62% 50%' },
  // A long table in the garden
  { id: 'consumer', kind: 'loan', name: 'სამომხმარებლო სესხი', calc: 'consumer', href: page('consumer-loan-for-emigrants'), photo: '1782038523014-831222a83f32', at: '48% 60%' },
];

// For the pictures in the bento cards. Term deposit in lari: the yearly rate by length, in months.
const TERM_RATES = [[24, 10.6], [21, 10.4], [18, 10.2], [13, 10.1], [12, 10.05], [9, 9.75], [6, 9.7], [3, 9.35]];
export const TERM = { min: 3, max: 24, amount: 10000 };
export const termRate = months => TERM_RATES.find(([from]) => months >= from)[1];
export const termInterest = months => TERM.amount * termRate(months) / 100 * months / 12;

// 10 600,5: a space between thousands, a comma before decimals. Same on the server and in the browser.
export const ka = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: 2 }).replace(/[,.]/g, ch => ch === ',' ? ' ' : ',');
