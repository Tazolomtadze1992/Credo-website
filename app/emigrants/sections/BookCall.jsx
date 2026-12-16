'use client';

// "დაჯავშნე ვიდეოზარი" (the bank's review): the button first opens the short video guides and what to have ready,
// then goes on to the booking form. Without JavaScript it is a plain link to the form.
import { useRef, useState } from 'react';
import Button from '../../../components/Button';
import { Check, Play } from '../../../components/icons';
import MoreLink from '../../../components/MoreLink';
import { CloseIcon, Sheet } from '../../promotions/promo-sheet';
import m from '../../promotions/promo-dayavi.module.css';
import { documents, videoGuides } from '../emigrants-data.mjs';
import b from './book-call.module.css';

// `link`: the quiet blue link beside a heading instead of the button.
export default function BookCall({ link = false }) {
  const [open, setOpen] = useState(false);
  const goOn = useRef(false);
  // The page is locked while the modal is open, so the move to the form waits until it has closed.
  function afterClose(event) {
    if (!goOn.current) return;
    goOn.current = false;
    event.preventDefault();
    const form = document.getElementById('booking');
    form?.scrollIntoView();
    form?.focus({ preventScroll: true });
  }
  const opener = { href: '#booking', 'aria-haspopup': 'dialog', onClick: e => { e.preventDefault(); setOpen(true); } };
  return <>
    {link ? <MoreLink {...opener}>დაჯავშნე ზარი</MoreLink> : <Button {...opener}>დაჯავშნე ვიდეოზარი</Button>}
    <Sheet open={open} onClose={() => setOpen(false)} onCloseAutoFocus={afterClose}>
      {K => <>
        <div className={m.scroll}>
          <div className={b.body}>
            <div className={b.head}>
              <K.Title className={b.title}>დაჯავშნე ვიდეოზარი</K.Title>
              <K.Close className={b.close} aria-label="დახურვა"><CloseIcon /></K.Close>
            </div>
            <h3 className={b.label}>ვიდეოინსტრუქციები</h3>
            <ul className={b.videos}>
              {videoGuides.new.map(v => <li key={v.title}><a href={v.href} target="_blank" rel="noreferrer">
                <span className={b.poster} aria-hidden="true"><span className={b.play}><Play /></span><span className={b.length}>{v.length}</span></span>
                <span className={b.videoTitle}>{v.title}<span className={b.srOnly}> · {v.length} წუთი, იხსნება Facebook-ზე</span></span>
              </a></li>)}
            </ul>
            <h3 className={b.label}>რა დაგჭირდება</h3>
            <ul className={b.docs}>{documents.new.map(d => <li key={d}><Check />{d}</li>)}</ul>
          </div>
        </div>
        <div className={m.actions}>
          <Button onClick={() => { goOn.current = true; setOpen(false); }}>გააგრძელე დაჯავშნა</Button>
        </div>
      </>}
    </Sheet>
  </>;
}
