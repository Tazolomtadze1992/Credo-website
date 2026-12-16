'use client';

// Contact us (spec #14): every official channel with its hours, one row and one line each, under the personal banker's heading.
// WhatsApp picks that channel in the booking form beside it.
import { contacts } from '../emigrants-data.mjs';
import { Fragment } from 'react';
import x from './sections.module.css';

const ICON = {
  whatsapp: <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20Z M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1a4 4 0 0 1-2-2l1-1-1-2L9 9.5Z" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
  video: <path d="M3 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm13 3 5-3v10l-5-3" />,
  facebook: <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z" />,
};

export default function Contact() {
  return <ul className={x.contacts}>
    {contacts.map(c => <li key={c.id}>
      <a href={c.href} onClick={c.id === 'whatsapp' ? e => { e.preventDefault(); window.dispatchEvent(new CustomEvent('emigrants:channel', { detail: 'whatsapp' })); } : undefined} {...(c.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        <span className={x.contactIcon} aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{ICON[c.id]}</svg></span>
        <span className={x.contactText}><b>{c.title}</b><span>{[c.value, ...c.hours.split(' · ')].filter(Boolean).map((part, i, list) => <Fragment key={part}>{i > 0 && ' '}<i>{part}{i < list.length - 1 && ' ·'}</i></Fragment>)}</span></span>
        <span className={x.contactCta}>{c.cta}</span>
      </a>
    </li>)}
  </ul>;
}
