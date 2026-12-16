// One question in a form or a calculator: its name above, a gray box under it that turns white while you are in it.
// The box is whatever stands inside: an <input>, a <select>, or a FieldBox when something stands beside the words.
//   <Field label="სახელი"><input name="name" /></Field>
//   <Field label="ტელეფონი"><FieldBox before="+30"><input type="tel" /></FieldBox></Field>
//   <Field as="div" role="radiogroup" labelId={id} aria-labelledby={id} label="…">…</Field>   a set of answers
import s from './Field.module.css';

export default function Field({ as: Tag = 'label', label, labelId, className = '', children, ...rest }) {
  return <Tag className={`${s.field} ${className}`.trim()} {...rest}>{label && <span id={labelId} className={s.label}>{label}</span>}{children}</Tag>;
}

// `large`: an amount of money, the one thing to type in a calculator
export function FieldBox({ before, after, large, children }) {
  return <span className={s.box} data-large={large || undefined}>{before && <span aria-hidden="true">{before}</span>}{children}{after && <span aria-hidden="true">{after}</span>}</span>;
}
