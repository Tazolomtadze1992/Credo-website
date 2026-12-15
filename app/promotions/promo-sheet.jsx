'use client';

// The frame the site's modals share: a centred dialog on larger screens, a Vaul bottom sheet on phones; the body
// scrolls, the buttons stay. Used by the offer and partner modals and the emigrants page's booking modal.
import * as Dialog from '@radix-ui/react-dialog';
import { Drawer } from 'vaul';
import { usePhone } from './promo-filter-sheet';
import m from './promo-dayavi.module.css';

export { CloseIcon } from './close-icon';

export function Sheet({ open, onClose, describedBy, onCloseAutoFocus, children }) {
  const K = usePhone() ? Drawer : Dialog;
  return <K.Root open={open} onOpenChange={o => { if (!o) onClose(); }}>
    <K.Portal>
      <K.Overlay className={m.overlay} />
      <K.Content className={m.modal} aria-describedby={describedBy} onCloseAutoFocus={onCloseAutoFocus}>
        {K === Drawer && <span className={m.handle} aria-hidden="true" />}
        {children(K)}
      </K.Content>
    </K.Portal>
  </K.Root>;
}
