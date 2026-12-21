'use client';

// The blue link. With an arrow it is "see all" beside a section's title or tabs; beside a button (`plain`) it is words only.
// An http address opens in a new tab.
import { useButtonLook } from './button-look';
import { Arrow } from './icons';
import m from './MoreLink.module.css';

export default function MoreLink({ href, plain, children, className = '', ...rest }) {
  const external = href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {};
  const Look = useButtonLook();
  if (Look) return <Look kind="link" plain={plain} href={href} className={className} {...external} {...rest}>{children}</Look>;
  return <a className={`${m.link} ${plain ? m.plain : ''} ${className}`.trim()} href={href} {...external} {...rest}>{children}{!plain && <Arrow />}</a>;
}
