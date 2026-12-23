'use client';

// "დაჯავშნე ვიდეოზარი" (the bank's review): the button first opens the short video guides and what to have ready,
// then goes on to the booking form. Without JavaScript it is a plain link to the form.
import { useState } from 'react';
import Button from '../../../components/Button';
import { CheckFilled, Play } from '../../../components/icons';
import MoreLink from '../../../components/MoreLink';
import Window from '../../../components/Window';
import { documents, videoGuides } from '../emigrants-data.mjs';
import b from './book-call.module.css';

// `link`: the quiet blue link beside a heading instead of the button.
export default function BookCall({ link = false }) {
  const [open, setOpen] = useState(false);
  const opener = { href: '#booking', 'aria-haspopup': 'dialog', onClick: e => { e.preventDefault(); setOpen(true); } };
  return <>
    {link ? <MoreLink {...opener}>დაჯავშნე ვიდეოზარი</MoreLink> : <Button {...opener}>დაჯავშნე ვიდეოზარი</Button>}
    <Window wide open={open} onClose={() => setOpen(false)} title="დაჯავშნე ვიდეოზარი" foot={leave => <Button onClick={() => leave('booking')}>გააგრძელე დაჯავშნა</Button>}>
      <h3 className={b.label}>ვიდეოინსტრუქციები</h3>
      <VideoGuides />
      <h3 className={b.label}>რა დაგჭირდება</h3>
      <ul className={b.docs}>{documents.new.map(d => <li key={d}><CheckFilled size={20} />{d}</li>)}</ul>
    </Window>
  </>;
}

// The three short guides for a new customer, as posters with play and length; in this window and under the steps (Steps.jsx).
export function VideoGuides({ className = '' }) {
  return <ul className={`${b.videos} ${className}`.trim()}>
    {videoGuides.new.map(v => <li key={v.title}><a href={v.href} target="_blank" rel="noreferrer">
      <span className={b.poster} aria-hidden="true"><img src={v.poster} alt="" loading="lazy" decoding="async" /><span className={b.play}><Play size={12} />{v.length}</span></span>
      <span className={b.videoTitle}>{v.title}<span className={b.srOnly}> · {v.length} წუთი, იხსნება Facebook-ზე</span></span>
    </a></li>)}
  </ul>;
}
