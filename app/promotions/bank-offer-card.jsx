// The banking offer card, shared by /promotions and the audience pages (e.g. /emigrants, which lists its own
// offers with it): photo with the status on it, the product, the title, then time left.
import D from './promo-bank.json';
import J from '../../components/nav-variants/menu-j.json';
import { CardFoot, StatusPill, U } from './promo-card';
import m from './promo-dayavi.module.css';
import c from './promo-card.module.css';
import s from './promotions.module.css';

export const L = Object.fromEntries(D.lines.map(([k, v]) => [k, v]));
export const P = Object.fromEntries(D.products.map(([k, , v]) => [k, v]));

// Stand-in photos (Unsplash, and the site's own car and health shots) until marketing sends the campaign images.
export const COVER = {
  b0: U('1563013544-824ae1b704d3'),  // card at a laptop
  b1: U('1556742049-0cfed4f6a45d'),  // paying at a counter
  b2: U('1512941937669-90a1b58e7e9c'),  // phone
  b3: U('1556740758-90de374c12ad'),  // shop
  b4: U('1601597111158-2fceff292cdc'),  // card terminal
  b5: U('1549317661-bd32c8ce0db2'),  // car on a street
  b6: U('1503376780353-7e6692767b70'),  // new car
  b7: U('1560518883-ce09059eeffa'),  // house and keys
  b8: U('1579621970563-ebec7560ff3e'),  // coins and a sprout
  b9: U('1436491865332-7a61a109cc05'),  // plane wing
  b10: U('1580048915913-4f8f5cb481c4'), // euro notes
  b11: '/assets/insurance/health.webp',
  b12: '/assets/news/mobile.webp',
  b13: '/promotions/dayavi-o1.jpg',
};

// Product-line icon for the card's chip (one ink, one surface; campaign images can take this slot later).
export const LINE_ICON = { l0: 'coins', l1: 'percent', l2: 'card', l3: 'piggy', l4: 'globe', l5: 'shield', l6: 'swap', l7: 'wallet', l8: 'phone' };

export function Icon({ name, size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: J.icons[name] }} />;
}

// t: timing(offer, now). Outside /promotions, wrap the list in c.tokens so the card has its colours and shadows.
export function BankOfferCard({ offer: o, t, href }) {
  return <a className={m.card} href={href} data-done={t.state === 'done' || undefined}>
    <span className={`${m.cover} ${c.cover}`} style={COVER[o.id] ? { backgroundImage: `url(${COVER[o.id]})` } : undefined}><StatusPill state={t.state} /></span>
    <span className={`${m.cardBody} ${c.body}`}>
      <span className={c.meta}><span className={c.tag}><Icon name={LINE_ICON[o.line] ?? 'wallet'} size={15} /><span>{P[o.product] ?? L[o.line]}</span></span></span>
      <h3 className={`${s.cardTitle} ${c.title}`}>{o.title}</h3>
      <CardFoot offer={o} t={t} />
    </span>
  </a>;
}
