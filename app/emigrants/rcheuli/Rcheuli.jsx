'use client';

import Button from '../../../components/Button';
import { RCHEULI_URL } from '../emigrants-data.mjs';
import { useReview } from '../grid/review';
import ProductIcon from '../products/ProductIcon';
import p from '../products/products.module.css';
import MoreLink from '../sections/more-link';
import c from './rcheuli.module.css';
import r from './rcheuli-light.module.css';

// Rcheuli is Credo's premium tier; its own site runs dark (#14161d), deep
// navy-teal (#023042) and the Credo coral (#ff5b46). This block borrows that.
const ABOUT_URL = 'https://credobank.ge/rcheuli';
// Credo's own photo of the Rcheuli lounge, from credobank.ge. Only 660px wide: ask the bank for the original.
const LOUNGE = 'https://imagedelivery.net/d_EE26O5eWcJDRYn-qMBOg/45931469-9f04-4339-af67-f261feb5ca00/public';
const external = { target: '_blank', rel: 'noreferrer' };

const BENEFITS = [
  { icon: 'card', title: 'უფასო პრემიუმ ბარათი', text: 'ინდივიდუალური ლიმიტები და ლაუნჯები აეროპორტებში' },
  { icon: 'deposit', title: 'მეტი სარგებელი ანაბრებზე', text: 'განსაკუთრებული განაკვეთები რჩეულებისთვის' },
  { icon: 'loan', title: 'სპეციალური პირობები სესხებზე', text: 'შენზე მორგებული საკრედიტო პროდუქტები' },
  { icon: 'bell', title: 'კონსიერჟი და პირადი ბანკირი', text: 'მოგზაურობა, საჩუქრები და მომსახურება რიგის გარეშე' },
];

const TITLE = 'გახდი რჩეული';
const LEDE = 'პრივილეგირებული მომსახურება — საზღვარგარეთიდანაც, დისტანციურად.';

const Eyebrow = () => <p className={c.eyebrow}><i aria-hidden="true" />კრედო რჩეული</p>;
const Apply = () => <a className={`${c.apply} ${c.coral}`} href={RCHEULI_URL} {...external}>
  შეავსე განაცხადი <ProductIcon kind="arrow" size={18} />
</a>;
const More = () => <a className={c.more} href={ABOUT_URL} {...external}>
  გაიგე მეტი <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 16 16 8M9 8h7v7" /></svg>
</a>;

/* A dark panel in rcheuli's own palette, benefits on a hairline grid. */
function Dark() {
  return <div className={c.dark}>
    <div className={c.darkTop}>
      <div>
        <Eyebrow />
        <h2 className={c.title}>{TITLE}</h2>
        <p className={c.lede}>{LEDE}</p>
      </div>
      <div className={c.actions}><Apply /><More /></div>
    </div>
    <ul className={c.darkGrid}>
      {BENEFITS.map(b => <li key={b.title} className={p.hot}>
        <ProductIcon kind={b.icon} size={26} className={c.benefitIcon} />
        <h3>{b.title}</h3>
        <p>{b.text}</p>
      </li>)}
    </ul>
  </div>;
}

/* Lighter versions under review by address (?rcheuli=card): on the white page, with dark only as an accent. */
const Head = () => <h2 className={r.title}>{TITLE}</h2>;
const Names = ({ className = '' }) => <ul className={`${r.names} ${className}`}>{BENEFITS.map(b => <li key={b.title}>{b.title}</li>)}</ul>;
const Links = () => <div className={r.actions}>
  <Button variant="secondary" size="small" href={RCHEULI_URL} {...external}>შეავსე განაცხადი</Button>
  <MoreLink href={ABOUT_URL}>გაიგე მეტი</MoreLink>
</div>;
const Logo = () => <span className={r.logo} aria-hidden="true"><i />რჩეული</span>;

/* Fable: no panel, one dark card on white */
const OneCard = () => <div className={r.oneCard}>
  <div className={r.card} aria-hidden="true"><Logo /><i className={r.dot} /></div>
  <div className={r.copy}><Head /><Names className={r.large} /><Links /></div>
</div>;

/* The pick of 16 Dec 2026 (Shift Nudge): the real lounge beside the four benefits, details included */
const Lounge = () => <div className={r.lounge}>
  <div className={r.copy}>
    <Head />
    <ul className={r.details}>{BENEFITS.map(b => <li key={b.title}><h3>{b.title}</h3><p>{b.text}</p></li>)}</ul>
    <Links />
  </div>
  <img src={LOUNGE} alt="რჩეულის ლაუნჯი" loading="lazy" />
</div>;

/* Interface Craft: the same dark, a third of the height */
const Slim = () => <div className={r.slim}><div><Head /><Names /></div><Links /></div>;

/* Claude: a membership pass, dark only on its stub */
const Pass = () => <div className={r.pass}>
  <div className={r.passMain}><Head /><Names className={r.pairs} /><Links /></div>
  <div className={r.passStub} aria-hidden="true"><Logo /><i className={r.dot} /></div>
</div>;

const VERSIONS = { card: OneCard, lounge: Lounge, slim: Slim, pass: Pass };

export default function Rcheuli({ className }) {
  const Version = VERSIONS[useReview().rcheuli];
  return <section className={className} data-grid-section aria-label="კრედო რჩეული">
    {Version ? <Version /> : <div className={`${p.variantBody} ${c.body}`}><Dark /></div>}
  </section>;
}
