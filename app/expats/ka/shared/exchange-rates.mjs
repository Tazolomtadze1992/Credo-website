// Placeholder rates until the page is connected to the rates API.
// Buy / sell are the bank's prices for the foreign currency, in GEL.

export const RATES_UPDATED_AT = "2026-12-11T10:00:00+04:00";

export const EXCHANGE_RATES = [
  {
    code: "USD",
    name: "აშშ დოლარი",
    flag: "/assets/expats/icons/flags/usd.svg",
    official: 2.7012,
    mycredo: { buy: 2.688, sell: 2.712 },
    branch: { buy: 2.68, sell: 2.72 },
  },
  {
    code: "EUR",
    name: "ევრო",
    flag: "/assets/expats/icons/flags/eur.svg",
    official: 3.1468,
    mycredo: { buy: 3.13, sell: 3.162 },
    branch: { buy: 3.12, sell: 3.17 },
  },
  {
    code: "GBP",
    name: "გირვანქა სტერლინგი",
    flag: "/assets/expats/icons/flags/gbp.svg",
    official: 3.6235,
    mycredo: { buy: 3.6, sell: 3.648 },
    branch: { buy: 3.585, sell: 3.66 },
  },
];

export const CURRENCIES = ["GEL", "USD", "EUR", "GBP"];

/**
 * Converts at the bank's Mycredo prices: the bank buys the currency you give
 * and sells the one you get; a cross conversion goes through GEL.
 */
export function convert(amount, from, to) {
  if (from === to) return amount;
  const rate = (code) => EXCHANGE_RATES.find((r) => r.code === code).mycredo;
  const gel = from === "GEL" ? amount : amount * rate(from).buy;
  return to === "GEL" ? gel : gel / rate(to).sell;
}
