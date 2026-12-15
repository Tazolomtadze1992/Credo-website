// "გამოთვალე" on a loan or a deposit opens the calculator window (sections/Calculators.jsx) for that product, one of
// `products` in bento-data.mjs. Without a product it opens the first of its kind.
export function openCalculator(kind, product) {
  window.dispatchEvent(new CustomEvent(`emigrants:${kind}`, { detail: product }));
}
