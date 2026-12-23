'use client';

// A list of the footer. In the new phone version its title opens it, so the contacts are not under two screens of links.
import { useId, useState } from 'react';
import { useNewPhone } from './phone-version/use-phone-version';
import s from './SiteFooter.module.css';

export default function FooterGroup({ title, children }) {
  const folds = useNewPhone(), [open, setOpen] = useState(false), id = useId();
  return <nav aria-label={title} data-open={(folds && open) || undefined}>
    <h2 className={s.title}>{folds ? <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}>{title}<i aria-hidden="true" /></button> : title}</h2>
    <div id={id} className={s.fold}><div>{children}</div></div>
  </nav>;
}
