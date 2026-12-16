// The blue link that ends in an arrow: "see all" beside a section's title or tabs, "find out more" beside a button.
// An http address opens in a new tab.
import { Arrow } from './icons';
import m from './MoreLink.module.css';

export default function MoreLink({ href, children, className = '', ...rest }) {
  const external = href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {};
  return <a className={`${m.link} ${className}`.trim()} href={href} {...external} {...rest}>{children}<Arrow /></a>;
}
