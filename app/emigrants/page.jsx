import MoreLink from '../../components/MoreLink';
import { MenuJHeader } from '../../components/nav-variants/MenuJHeader';
import SectionHeading from '../../components/SectionHeading';
import Booking from './booking/Booking';
import HeroGlobe from './globe/HeroGlobe';
import Versions from './grid/Versions';
import Products from './products/Products';
import Range, { WithoutRange } from './range/Range';
import Rcheuli from './rcheuli/Rcheuli';
import BookCall from './sections/BookCall';
import CalculatorSection from './calculators/CalculatorSection';
import CalculatorWindow from './sections/Calculators';
import Community from './sections/Community';
import HeroOffers from './sections/HeroOffers';
import LoansDeposits from './sections/LoansDeposits';
import Mycredo from './sections/Mycredo';
import Transfers from './sections/Transfers';
import Offers from './sections/Offers';
import Steps from './steps/Steps';
import StepsLink from './steps/StepsLink';
import { ALL_OFFERS, ALL_SERVICES_URL, FACEBOOK_URL, heroCampaign } from './emigrants-data.mjs';
import styles from './emigrants.module.css';
import '../theme-orange.css';

export const metadata = {
  title: 'ემიგრანტებისთვის · კრედო ბანკი',
  description: 'გახდი კრედო ბანკის მომხმარებელი საქართველოში ჩამოსვლის გარეშე, ვიდეობანკინგით.',
};

export default function EmigrantsPage() {
  return <Versions><div className={styles.root} data-ends="card-middle">
    <a className="skip-link" href="#emigrants-main">მთავარ შინაარსზე გადასვლა</a>
    <MenuJHeader switchable={false} />
    <main id="emigrants-main" className={styles.main}>
      <section className={styles.hero} aria-labelledby="emigrants-title">
        <div className={styles.heroCopy}>
          {/* The campaign copy comes from one CMS slot (heroCampaign); the button stays. */}
          <h1 id="emigrants-title">{heroCampaign.title}</h1>
          <p className={styles.lede}>{heroCampaign.text}</p>
          <div className={styles.heroActions} data-hero-button="like-text" data-hero-button-size="big">
            <BookCall />
            <HeroOffers />
          </div>
        </div>
        <HeroGlobe className={styles.globeStage} />
      </section>

      <div className={styles.content}>
        {/* The brief's order, after the bank's review: hero · three steps · offers · transfers, rates and the currency calculator in tabs
            · loans and deposits (calculator in a dialog) · Mycredo, the colourful pause between the text sections · products · რჩეული · banker and booking.
            Taken off: the Mastercard block, community, FAQ and the contact list. */}

        <section className={styles.section} id="steps" aria-labelledby="steps-heading">
          <Steps heading={<SectionHeading id="steps-heading" title="როგორ ხდები მომხმარებელი"><StepsLink /></SectionHeading>} />
        </section>

        <section className={styles.section} id="offers" aria-labelledby="offers-heading">
          <SectionHeading id="offers-heading" title="სპეციალური შეთავაზებები"><MoreLink href={ALL_OFFERS}>ყველა შეთავაზება</MoreLink></SectionHeading>
          <Offers />
        </section>

        <section className={styles.section} id="transfers" aria-labelledby="transfers-heading">
          <SectionHeading id="transfers-heading" title="გზავნილები და ვალუტის კურსები" />
          <Transfers />
        </section>

        {/* In Variant 3 loans, deposits and products are one section, here (range/) */}
        <Range className={styles.section}><section className={styles.section} id="loans" aria-labelledby="loans-heading">
          <SectionHeading id="loans-heading" title="სესხები და ანაბრები" />
          <LoansDeposits />
          <CalculatorWindow />
        </section></Range>
        <CalculatorSection className={styles.section} />

        <Mycredo className={styles.appBanner} />

        <WithoutRange><section className={styles.section} id="products" aria-labelledby="products-heading">
          <SectionHeading id="products-heading" title="პროდუქტები და სერვისები"><MoreLink href={ALL_SERVICES_URL}>ყველა სერვისი</MoreLink></SectionHeading>
          <Products />
        </section></WithoutRange>

        <Rcheuli className={styles.rcheuliBlock} />

        <Booking />

        <Community className={styles.section} />

        <footer className={styles.footer}>
          <a href="/#site-top">კრედო ბანკი</a>
          <span className={styles.footerLinks}>
            <a href={FACEBOOK_URL} target="_blank" rel="noreferrer">ემიგრანტების Facebook გვერდი <span aria-hidden="true">↗</span></a>
          </span>
          {/* the licence of the head in step 2 asks for this line */}
          <p className={styles.credit}>3D სკანი: „Infinite“, Lee Perry-Smith (Infinite Realities), <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a></p>
        </footer>
      </div>
    </main>
  </div></Versions>;
}
