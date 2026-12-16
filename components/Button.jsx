// The site's buttons. Primary: the coral gradient, for the one main action. Secondary: Blue 50 with Blue 500 text, for the
// rest, also when two stand side by side. Going to another page from a section is a link (MoreLink), not a button.
//   <Button href="…">…</Button>   <Button variant="secondary" onClick={…}>…</Button>
// size="small" is for a button inside a cell or beside a link: 44px high, in the Strong style.
// `href` makes it a link, otherwise it is a <button>. Size and shape come from .action in app/globals.css, which the older
// buttons use too.
import b from './Button.module.css';

const VARIANT = { primary: 'action', secondary: `action action-secondary ${b.secondary}` };

export default function Button({ variant = 'primary', size, href, className = '', ...rest }) {
  const look = `${VARIANT[variant]} ${b.button} ${size === 'small' ? b.small : ''} ${className}`.trim();
  return href ? <a className={look} href={href} {...rest} /> : <button type="button" className={look} {...rest} />;
}
