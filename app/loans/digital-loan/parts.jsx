'use client';

// The pieces the two layouts are put together from
import { useId, useState } from 'react';
import MoreLink from '../../../components/MoreLink';
import SectionHeading from '../../../components/SectionHeading';
import { faq, incomes, terms } from './digital-data.mjs';
import p from './parts.module.css';

export function Section({ title, children, className = '', aside }) {
  const id = useId();
  return <section className={`${p.section} ${className}`} aria-labelledby={id}><SectionHeading id={id} title={title}>{aside}</SectionHeading>{children}</section>;
}

// Cells side by side: space between them, or in the Swiss grid the lines, which every cell draws round itself and past its corners
export const Cells = ({ as: Tag = 'ul', n, className = '', children }) => <Tag className={`${p.cells} ${className}`} style={{ '--n': n }}>{children}</Tag>;
export const Marks = () => ['tl', 'tr', 'bl', 'br'].map(at => <i key={at} className={p.mark} data-at={at} aria-hidden="true" />);

export const Terms = () => <Cells as="dl" n={4} className={p.terms}>{terms.map(t => <div key={t.label} className={p.term}>
  <dt>{t.label}</dt><dd className={p.big}>{t.value}<small>{t.after}</small></dd><dd className={p.note}>{t.note}</dd><Marks />
</div>)}</Cells>;

export const TermRows = () => <dl className={p.rows}>{terms.map(t => <div key={t.label}><dt>{t.label}</dt><dd><b>{t.value}</b>{t.after}<span>{t.note}</span></dd></div>)}</dl>;

export const WhoNames = () => <Cells n={2} className={p.names}>{incomes.map(x => <li key={x.name} className={p.words}><h3>{x.name}</h3><Marks /></li>)}</Cells>;

export const photoProps = (photo, wide) => ({ src: photo.src(wide), srcSet: [0.5, 1, 1.6].map(k => Math.round(wide * k)).map(w => `${photo.src(w)} ${w}w`).join(', '), style: { objectPosition: photo.at }, alt: '' });
export const Photo = ({ photo, wide, sizes, eager, className = '' }) => <img {...photoProps(photo, wide)} sizes={sizes} className={`${p.photo} ${className}`}
  loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding={eager ? 'sync' : 'async'} />;

export function Faq({ first }) {
  const list = first ? [first, ...faq] : faq;
  const [open, setOpen] = useState([]), id = useId();
  const toggle = i => setOpen(o => (o.includes(i) ? o.filter(x => x !== i) : [...o, i]));
  return <div className={p.faq}>{list.map((x, i) => <div key={x.q} data-open={open.includes(i) || undefined}>
    <h3><button type="button" aria-expanded={open.includes(i)} aria-controls={`${id}-${i}`} onClick={() => toggle(i)}><span>{x.q}</span><i aria-hidden="true" /></button></h3>
    <div id={`${id}-${i}`} className={p.fold}><div><p>{x.a}</p>{x.link && <MoreLink plain href={x.link.href}>{x.link.label}</MoreLink>}</div></div>
  </div>)}</div>;
}
