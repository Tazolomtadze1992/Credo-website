import { RCHEULI_URL } from '../emigrants-data.mjs';
import ProductIcon from '../products/ProductIcon';
import p from '../products/products.module.css';
import c from './rcheuli.module.css';

// Rcheuli is Credo's premium tier; its own site runs dark (#14161d), deep
// navy-teal (#023042) and the Credo coral (#ff5b46). This block borrows that.
const ABOUT_URL = 'https://credobank.ge/rcheuli';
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

export default function Rcheuli({ className }) {
  return <section className={className} aria-label="კრედო რჩეული">
    <div className={`${p.variantBody} ${c.body}`}><Dark /></div>
  </section>;
}
