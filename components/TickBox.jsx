// A box to tick, with its words beside it. Ticked, it is Credo blue, never black.
//   <TickBox required>…</TickBox>
import t from './TickBox.module.css';

export default function TickBox({ children, ...rest }) { return <label className={t.tick}><input type="checkbox" {...rest} /><span>{children}</span></label>; }
