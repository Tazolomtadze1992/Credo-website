// Loan and deposit cards open the calculator dialog (sections/Calculators.jsx) on their tab, filled in.
export function openCalculator(kind, detail) {
  window.dispatchEvent(new CustomEvent(`emigrants:${kind}`, { detail }));
}
