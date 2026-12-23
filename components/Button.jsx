'use client';

// The site's buttons. Primary: the coral gradient, for the one main action. Secondary: Blue 50 with Blue 500 text, for the
// rest, also when two stand side by side. Going to another page from a section is a link (MoreLink), not a button.
//   <Button href="…">…</Button>   <Button variant="secondary" onClick={…}>…</Button>
// There is one size, 44px high, in the Button style: capitals. Write the words as usual, the style turns them into capitals.
// `href` makes it a link, otherwise it is a <button>. The shape and the colours come from .action in app/globals.css, which the older,
// bigger buttons use too.
import b from './Button.module.css';
import { useButtonLook } from './button-look';

const VARIANT = { primary: `action ${b.primary}`, secondary: `action action-secondary ${b.secondary}` };

export default function Button({ variant = 'primary', href, className = '', ...rest }) {
  const Look = useButtonLook();
  if (Look) return <Look kind={variant === 'primary' ? 'fill' : 'soft'} href={href} className={className} {...rest} />;
  const look = `${VARIANT[variant]} ${b.button} ${className}`.trim();
  return href ? <a className={look} href={href} {...rest} /> : <button type="button" className={look} {...rest} />;
}
