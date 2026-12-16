'use client';

// The page's window: centred on a large screen, a sheet from the bottom on a phone (drag it down to close). The title and
// the cross on top, what it is about under them, and its one button at the foot, always in view.
//   <Window open={open} onClose={…} title="…" foot={leave => <Button …/>}>…</Window>
// `leave(id)` closes the window and goes to a section: the page is locked while the window is open, so it moves after.
// Otherwise the focus goes back to what opened it.
// It stands outside the page's own root, so it only uses the names in globals.css.
import { useRef, useSyncExternalStore } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Drawer } from 'vaul';
import { Cross } from './icons';
import w from './Window.module.css';

const PHONE = '(max-width:640px)';
const subscribe = onChange => { const mq = window.matchMedia(PHONE); mq.addEventListener('change', onChange); return () => mq.removeEventListener('change', onChange); };
const usePhone = () => useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches, () => false);
// While the page is being tuned: the DialKit panel can be used with a window open
const keepOpen = e => { if (e.detail?.originalEvent?.target?.closest?.('.dialkit-root,[class*=dialkit]')) e.preventDefault(); };

export default function Window({ open, onClose, title, wide, foot, children }) {
  const K = usePhone() ? Drawer : Dialog;
  const next = useRef(null), from = useRef(null);
  const leave = id => { next.current = id; onClose(); };
  function closed(event) {
    const section = next.current && document.getElementById(next.current);
    next.current = null;
    event.preventDefault();
    if (!section) return from.current?.focus({ preventScroll: true });
    section.scrollIntoView();
    section.focus({ preventScroll: true });
  }
  return <K.Root open={open} onOpenChange={o => { if (!o) onClose(); }}>
    <K.Portal>
      <K.Overlay className={w.overlay} />
      <K.Content className={w.window} data-wide={wide || undefined} aria-describedby={undefined} onOpenAutoFocus={() => { from.current = document.activeElement; }} onCloseAutoFocus={closed} onInteractOutside={keepOpen}>
        <div className={w.scroll}>
          <div className={w.head}>
            <K.Title className={w.title}>{title}</K.Title>
            <K.Close className={w.close} aria-label="დახურვა"><Cross size={18} /></K.Close>
          </div>
          {children}
        </div>
        <div className={w.foot}>{foot(leave)}</div>
      </K.Content>
    </K.Portal>
  </K.Root>;
}
