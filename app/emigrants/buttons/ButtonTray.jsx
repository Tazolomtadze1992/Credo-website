'use client';

// All versions of the picked style in one row at the bottom of the screen: the page itself has no icon-only or outlined button.
import LabButton from './LabButton';
import { KINDS, STYLES } from './styles-list.mjs';
import t from './button-tray.module.css';

export default function ButtonTray({ look }) {
  const style = STYLES.find(s => s.id === look);
  return <aside className={t.tray} aria-label={style.label}>
    <ul>{style.kinds.map(id => {
      const [name, { long, ...props }] = KINDS[id];
      const words = props.kind === 'link' ? 'გაიგე მეტი' : long ? 'დაჯავშნე ვიდეოზარი' : 'დაჯავშნე';
      return <li key={id}><LabButton key={look} look={look} {...props} aria-label={props.side === 'only' ? words : undefined}>{words}</LabButton><span>{name}</span></li>;
    })}</ul>
  </aside>;
}
