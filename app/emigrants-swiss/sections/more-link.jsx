// The page's one "see all" link: at the right of a section's heading (or its tabs), always with an arrow.
import ProductIcon from '../products/ProductIcon';
import x from './sections.module.css';

export default function MoreLink({ href, children, ...rest }) {
  const external = href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {};
  return <a className={x.more} href={href} {...external} {...rest}>{children}<ProductIcon kind="arrow" size={18} /></a>;
}
