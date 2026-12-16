'use client';

// "დაჯავშნე ვიდეოზარი" (the bank's review): the button first opens the short video guides and what to have ready,
// then goes on to the booking form. Without JavaScript it is a plain link to the form.
import { useRef, useState } from 'react';
import { CloseIcon, Sheet } from '../../promotions/promo-sheet';
import m from '../../promotions/promo-dayavi.module.css';
import ProductIcon from '../products/ProductIcon';
import { documents, videoGuides } from '../emigrants-data.mjs';
import x from './sections.module.css';
import b from './book-call.module.css';

const Play = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>;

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
  return <>
    <a className={link ? x.more : 'action'} href="#booking" aria-haspopup="dialog" onClick={e => { e.preventDefault(); setOpen(true); }}>
      {link ? <>დაჯავშნე ზარი<ProductIcon kind="arrow" size={18} /></> : 'დაჯავშნე ვიდეოზარი'}
    </a>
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
            <ul className={b.docs}>{documents.new.map(d => <li key={d}><ProductIcon kind="check" size={18} />{d}</li>)}</ul>
          </div>
        </div>
        <div className={m.actions}>
          <button type="button" className="action" onClick={() => { goOn.current = true; setOpen(false); }}>გააგრძელე დაჯავშნა</button>
        </div>
      </>}
    </Sheet>
  </>;
}
