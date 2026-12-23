// The decided cards (Tazo, 17 Dec 2026), open on white with a gray plate behind them on hover:
//   OfferCard    an offer of the bank: photo, title, until when. A link.
//   DayaviCard   a და-ყა-ვი offer of a shop: photo, the shop's logo, title, term and place, until when. Opens a window.
//   PartnerCard  a shop: its logo for a picture, name, term, place. Opens a window.
//   ProductCard  a loan or an insurance: photo, name, the one fact about it. A link. (22 Dec 2026)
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

// A photo from Unsplash comes as wide as it stands: up to 420 over the words; on a phone 132, as the 88 square is cut out of a wide one.
const widths = (src, phone = '132px') => /unsplash\.com.*[?&]w=\d+/.test(src) ? { srcSet: [400, 600, 900, 1200].map(w => `${src.replace(/([?&]w=)\d+/, `$1${w}`)} ${w}w`).join(', '), sizes: `(max-width:591px) ${phone}, 420px` } : {};
export const Photo = ({ src, at, cutout, phone, children }) => <span className={c.photo} data-cutout={cutout || undefined}>{src && <img {...widths(src, phone)} src={src} style={at && { objectPosition: at }} alt="" loading="lazy" decoding="async" />}{children}</span>;
// A shop's logo on white, or a shop sign without one. `id` sizes the few logos that need it (Cards.module.css).
const LogoPicture = ({ logo }) => <span className={`${c.photo} ${c.logo}`}>{logo?.src ? <img src={logo.src} data-logo={logo.id} alt="" /> : <Store size={44} />}</span>;
// In place of a picture: Credo's gradient with white words (გახდი პარტნიორი)
export const EmptyPicture = ({ children }) => <span className={`${c.photo} ${c.logo} ${c.empty}`} aria-hidden="true">{children}</span>;

// Until when. Red in the last days, a gray pill once it is over.
export const Deadline = ({ text, urgent, ended }) => (ended ? <span className={c.pill}>{text}</span>
  : <span className={c.until} data-urgent={urgent || undefined}><Clock /><span>{text}</span></span>);

// Keepz's own mark: the shop takes it at the counter
export const KeepzMark = ({ className = '' }) => <span className={`${c.keepz} ${className}`.trim()}><svg width="15" height="15" viewBox="0 0 12 12" aria-hidden="true"><circle cx="2" cy="2.7" r="1.6" fill="#6A5CF5" /><circle cx="2" cy="9.3" r="1.6" fill="#6A5CF5" /><circle cx="6.3" cy="6" r="1.5" fill="#6A5CF5" /><circle cx="10" cy="2.7" r="1.5" fill="#3DBE8B" /><circle cx="10" cy="9.3" r="1.5" fill="#F2C230" /></svg>keepz</span>;

// A shop's small logo over the title. Its name is written out when there is no logo, or when the logo is only a symbol.
export const Brand = ({ logo, name }) => <span className={c.brand}>{logo.src && <img src={logo.src} data-logo={logo.id} alt={logo.symbol ? '' : name} />}{(!logo.src || logo.symbol) && <span>{name}</span>}</span>;

// In the new phone version (components/phone-version) the pictures of an offer, a და-ყა-ვი offer and a shop are big: one under another, or in a
// row to swipe when the list is `even`
export const OfferCard = ({ photo, end, className = '', ...card }) => <Card {...card} className={`${c.offer} ${className}`.trim()} picture={<Photo src={photo} phone="94vw" />}><Deadline {...end} /></Card>;

// `at`: which part of the photo shows. `cutout`: a thing without a background, on a gray tile that turns white on the gray plate, like the logos.
// `kind`: its type in a white pill on the photo, an icon and a word. `before`: the start of the name that repeats the type, only read out.
// On a phone the photo stays big, over the words, one card under another (Tazo, 23 Dec 2026, after TBC's loans); the other cards are rows there.
export const ProductCard = ({ photo, at, cutout, fact, kind, before, title, className = '', ...card }) => <Card {...card} className={`${c.product} ${className}`.trim()}
  title={before ? <><span className={c.before}>{before}</span>{title}</> : title}
  picture={<Photo src={photo} at={at} cutout={cutout} phone="94vw">{kind && <span className={`${c.onPhoto} ${c.kind}`} aria-hidden="true">{kind}</span>}</Photo>}><span>{fact}</span></Card>;

// `rows`, if given, stand in place of the terms: each line with an icon before it, like the clock ({ text, icon }; the offers page tries them)
const Rows = ({ rows }) => rows.map(r => <span key={r.text} className={c.row}>{r.icon}<span>{r.text}</span></span>);

// `endOnPhoto`: the days left in a white pill on the photo's top right (the offers page); the old phone version's small photo keeps them under the text
export const DayaviCard = ({ photo, logo, shop, keepz, terms, rows, end, endOnPhoto, className = '', ...card }) => <Card {...card} className={`${c.dayavi} ${className}`.trim()}
  picture={<Photo src={photo} phone="94vw">{endOnPhoto && <span className={c.onPhoto}><Deadline {...end} /></span>}</Photo>}
  above={<span className={c.brandRow}><Brand logo={logo} name={shop} />{keepz && <KeepzMark />}</span>}>
  {rows ? <Rows rows={rows} /> : <span className={c.terms}>{terms.map((term, i) => <span key={term}>{i > 0 && ' '}{term}</span>)}</span>}
  <span className={c.end} data-moved={endOnPhoto || undefined}><Deadline {...end} /></span>
</Card>;

export const PartnerCard = ({ logo, shop, keepz, terms, rows, className = '', ...card }) => <Card {...card} className={`${c.partner} ${className}`.trim()} title={shop} aside={keepz && <KeepzMark />} picture={<LogoPicture logo={logo} />}>
  {rows ? <Rows rows={rows} /> : terms.map(term => <span key={term}>{term}</span>)}
</Card>;
