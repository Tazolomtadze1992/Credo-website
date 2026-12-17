'use client';

// პარტნიორი მაღაზიები: "where can I pay with და-ყა-ვი?" (the და-ყა-ვი tab answers "what is on offer right now?").
// The card is PartnerCards in promo-cards.jsx, the window PartnerSheet in promo-modal.jsx.
import { Store } from '../../components/icons';
import { logoSrc } from './promo-card';
import D from './promo-dayavi.json';
import p$ from './promo-partners.module.css';

export const PARTNERS = Object.entries(D.partners).map(([id, p]) => ({ id, ...p }));

// The window's cover is the partner's logo, or a shop icon without one.
export function Cover({ p, className, children }) {
  return <span className={className}>
    {logoSrc(p.id)
      ? <img className={p$.logoImg} data-logo={p.id} src={logoSrc(p.id)} alt="" />
      : <Store size={44} width={1.2} />}
    {children}
  </span>;
}
