// A box to tick, with its words beside it. Ticked, it is Credo blue, never black.
//   <TickBox required error="…">…</TickBox>      `error`: shows under the words when the form is sent without it
import { useId } from 'react';
import t from './TickBox.module.css';

export default function TickBox({ error, children, ...rest }) {
  const id = useId();
  return <label className={t.tick}><input type="checkbox" aria-describedby={error ? id : undefined} {...rest} /><span>{children}{error && <span id={id} className={t.error}>{error}</span>}</span></label>;
}
