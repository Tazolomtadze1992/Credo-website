// What the calculators share (the currency one in RateCalculator.jsx, loans and deposits in ../sections/Calculators.jsx): the question.
// The answer is in components/LoanAnswer.jsx; the big one and its lines here are only for the English converter on /expats-en.
import c from './calculator.module.css';

// `gain`: how much better it is than elsewhere, beside the number
export const Answer = ({ label, value, symbol, gain, htmlFor }) => <p className={c.answer}>
  <span>{label}</span>
  <output htmlFor={htmlFor} aria-live="polite">{value}<small> {symbol}</small></output>
  {gain && <b>{gain}</b>}
</p>;

// [[name, value, total?], …]
export const Lines = ({ rows }) => <dl className={c.lines}>{rows.map(([dt, dd, total]) => <div key={dt} data-total={total || undefined}><dt>{dt}</dt><dd>{dd}</dd></div>)}</dl>;

// What you type and pick, close together
export const Ask = ({ children }) => <div className={c.ask}>{children}</div>;
