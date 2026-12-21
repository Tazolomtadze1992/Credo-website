// The three decided cards (Tazo, 17 Dec 2026), open on white with a gray plate behind them on hover:
//   OfferCard    an offer of the bank: photo, title, until when. A link.
//   DayaviCard   a და-ყა-ვი offer of a shop: photo, the shop's logo, title, term and place, until when. Opens a window.
//   PartnerCard  a shop: its logo for a picture, name, term, place. Opens a window.
//   <CardList>{offers.map(o => <OfferCard key={o.id} href title photo end={{ text: 'დარჩა 3 დღე', urgent: true }} />)}</CardList>
// The cards know nothing about offers data: /promotions fills them in app/promotions/promo-cards.jsx, /emigrants in sections/Offers.jsx.
import { Children } from 'react';
import { Clock, Store } from './icons';
import c from './Cards.module.css';

// Four in a row, then three, two, and rows with a small photo on a phone. `even`: never three, for a list of four.
export function CardList({ even, className = '', children }) {
  return <div className={c.box}><ul className={`${c.list} ${className}`.trim()} data-even={even || undefined}>{Children.map(children, card => <li>{card}</li>)}</ul></div>;
}

// "Ria-ს" never breaks at its hyphen
const whole = title => (typeof title === 'string' ? title.replace(/(\w)-(?=\S)/g, '$1-⁠') : title);

// What all cards are made of. `href` makes it a link, `onOpen` a button that opens a window. `over`: marks drawn over the whole card.
export function Card({ href, onOpen, picture, above, title, aside, over, className = '', children, ...rest }) {
  const Tag = href ? 'a' : 'button', Title = href ? 'h3' : 'span';
  const heading = <Title className={c.title}>{whole(title)}</Title>;
  return <Tag className={`${c.card} ${className}`.trim()} {...(href ? { href } : { type: 'button', onClick: onOpen, 'aria-haspopup': 'dialog' })} {...rest}>
    {picture}
    <span className={c.text}>
      {above}
      {aside ? <span className={c.head}>{heading}{aside}</span> : heading}
      {children && <span className={c.lines}>{children}</span>}
    </span>
    {over}
  </Tag>;
}

const Photo = ({ src, children }) => <span className={c.photo}>{src && <img src={src} alt="" loading="lazy" decoding="async" />}{children}</span>;
// A shop's logo on white, or a shop sign without one. `id` sizes the few logos that need it (Cards.module.css).
const LogoPicture = ({ logo }) => <span className={`${c.photo} ${c.logo}`}>{logo?.src ? <img src={logo.src} data-logo={logo.id} alt="" /> : <Store size={44} />}</span>;
// In place of a picture: an empty frame with words (გახდი პარტნიორი)
export const EmptyPicture = ({ children }) => <span className={`${c.photo} ${c.logo} ${c.empty}`} aria-hidden="true">{children}</span>;

// Until when. Red in the last days, a gray pill once it is over.
export const Deadline = ({ text, urgent, ended }) => (ended ? <span className={c.pill}>{text}</span>
  : <span className={c.until} data-urgent={urgent || undefined}><Clock /><span>{text}</span></span>);

// Keepz's own mark: the shop takes it at the counter
export const KeepzMark = ({ className = '' }) => <span className={`${c.keepz} ${className}`.trim()}><svg width="15" height="15" viewBox="0 0 12 12" aria-hidden="true"><circle cx="2" cy="2.7" r="1.6" fill="#6A5CF5" /><circle cx="2" cy="9.3" r="1.6" fill="#6A5CF5" /><circle cx="6.3" cy="6" r="1.5" fill="#6A5CF5" /><circle cx="10" cy="2.7" r="1.5" fill="#3DBE8B" /><circle cx="10" cy="9.3" r="1.5" fill="#F2C230" /></svg>keepz</span>;

// A shop's small logo over the title. Its name is written out when there is no logo, or when the logo is only a symbol.
export const Brand = ({ logo, name }) => <span className={c.brand}>{logo.src && <img src={logo.src} data-logo={logo.id} alt={logo.symbol ? '' : name} />}{(!logo.src || logo.symbol) && <span>{name}</span>}</span>;

export const OfferCard = ({ photo, end, ...card }) => <Card {...card} picture={<Photo src={photo} />}><Deadline {...end} /></Card>;

// `rows`, if given, stand in place of the terms: each line with an icon before it, like the clock ({ text, icon }; the offers page tries them)
const Rows = ({ rows }) => rows.map(r => <span key={r.text} className={c.row}>{r.icon}<span>{r.text}</span></span>);

// `endOnPhoto`: the days left in a white pill on the photo's top right (the offers page); a phone's small photo keeps them under the text
export const DayaviCard = ({ photo, logo, shop, keepz, terms, rows, end, endOnPhoto, ...card }) => <Card {...card}
  picture={<Photo src={photo}>{endOnPhoto && <span className={c.onPhoto}><Deadline {...end} /></span>}</Photo>}
  above={<span className={c.brandRow}><Brand logo={logo} name={shop} />{keepz && <KeepzMark />}</span>}>
  {rows ? <Rows rows={rows} /> : <span className={c.terms}>{terms.map((term, i) => <span key={term}>{i > 0 && ' '}{term}</span>)}</span>}
  <span className={c.end} data-moved={endOnPhoto || undefined}><Deadline {...end} /></span>
</Card>;

export const PartnerCard = ({ logo, shop, keepz, terms, rows, ...card }) => <Card {...card} title={shop} aside={keepz && <KeepzMark />} picture={<LogoPicture logo={logo} />}>
  {rows ? <Rows rows={rows} /> : terms.map(term => <span key={term}>{term}</span>)}
</Card>;
