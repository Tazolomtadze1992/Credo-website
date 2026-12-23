// One question in a form or a calculator: its name above, a gray box under it that turns white while you are in it.
// The box is whatever stands inside: an <input>, a <select>, or a FieldBox when something stands beside the words.
//   <Field label="სახელი"><input name="name" /></Field>
//   <Field label="ტელეფონი"><FieldBox before="+30"><input type="tel" /></FieldBox></Field>
//   <Field label="ქვეყანა" error="ქვეყანა ჯერ არ აგირჩევია">{described => <select required {...described} />}</Field>
// `error`: what is wrong, in our words. It shows with the red edge: after a wrong answer, or when the form is sent. `wrong` shows it at once.
//   <Field as="div" role="radiogroup" labelId={id} aria-labelledby={id} label="…">…</Field>   a set of answers
import { useId } from 'react';
import s from './Field.module.css';

export default function Field({ as: Tag = 'label', label, labelId, labelFor, error, wrong, className = '', children, ...rest }) {
  const id = useId(), described = { 'aria-describedby': error ? id : undefined, 'aria-invalid': wrong || undefined };
  return <Tag className={`${s.field} ${className}`.trim()} {...rest}>{label && (labelFor ? <label htmlFor={labelFor} className={s.label}>{label}</label> : <span id={labelId} className={s.label}>{label}</span>)}{typeof children === 'function' ? children(described) : children}{error && <FieldError id={id} on={wrong}>{error}</FieldError>}</Tag>;
}

// Two things to answer in one box, the country's code and the number: as="div" and labelFor, the id of the one the name belongs to.

// The line itself, for what stands outside a Field. It shows while something beside it is wrong.
export const FieldError = ({ on, children, ...rest }) => <span className={s.error} data-on={on || undefined} {...rest}>{children}</span>;

// `large`: an amount of money, the one thing to type in a calculator
export function FieldBox({ before, after, large, children }) {
  return <span className={s.box} data-large={large || undefined}>{before && <span aria-hidden="true">{before}</span>}{children}{after && <span aria-hidden="true">{after}</span>}</span>;
}
