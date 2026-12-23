/* Number formatting shared by the loan and deposit cards and the calculator window (CalcWindow.tsx) */

/* Whole or decimal money, grouped by spaces: 10 000, 6 200.00 */
export const money = (value, decimals = 0) =>
  new Intl.NumberFormat("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value).replace(/,/g, " ");

/* A rate as a percent: 0.11 → 11%, 0.204 → 20.4% */
export const percent = (rate) => `${(rate * 100).toFixed(1).replace(/\.0$/, "")}%`;
