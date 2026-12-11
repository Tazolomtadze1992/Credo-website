// Loan and deposit cards open the calculator (sections/Calculators.jsx) on their tab, preset, and scroll to it.
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function openCalculator(kind, detail) {
  window.dispatchEvent(new CustomEvent(`emigrants:${kind}`, { detail }));
  document.getElementById('calculators')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
}
