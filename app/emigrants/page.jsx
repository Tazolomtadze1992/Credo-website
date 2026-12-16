import AppShowcase from '../../components/AppShowcase';
import { MenuJHeader } from '../../components/nav-variants/MenuJHeader';
import TransferGlobe from '../../components/TransferGlobe';
import Booking from './booking/Booking';
import GridReview from './grid/review';
import Products from './products/Products';
import Rcheuli from './rcheuli/Rcheuli';
import AppPlace from './sections/AppPlace';
import BookCall from './sections/BookCall';
import CalculatorDialog from './sections/Calculators';
import LoansDeposits from './sections/LoansDeposits';
import MoreLink from './sections/more-link';
import Transfers from './sections/Transfers';
import Offers from './sections/Offers';
import Steps from './steps/Steps';
import { ALL_OFFERS, ALL_SERVICES_URL, FACEBOOK_URL, SOURCE_URL, heroCampaign } from './emigrants-data.mjs';
import PageVersion from './versions/PageVersion';
import styles from './emigrants.module.css';

export const metadata = {
  title: 'ემიგრანტებისთვის · კრედო ბანკი',
  description: 'გახდი კრედო ბანკის მომხმარებელი საქართველოში ჩამოსვლის გარეშე — ვიდეობანკინგით.',
};

export default function EmigrantsPage() {
  return <div className={styles.root}>
    <a className="skip-link" href="#emigrants-main">მთავარ შინაარსზე გადასვლა</a>
    <MenuJHeader switchable={false} />
    <main id="emigrants-main" className={styles.main}>
      <section className={styles.hero} aria-labelledby="emigrants-title">
        <div className={styles.heroCopy}>
          {/* The campaign copy comes from one CMS slot (heroCampaign); the button stays. */}
          <h1 id="emigrants-title">{heroCampaign.title}</h1>
          <p className={styles.lede}>{heroCampaign.text}</p>
          <div className={styles.heroActions}>
            <BookCall />
          </div>
        </div>
        <div className={styles.globeStage}>
          <TransferGlobe network="georgia" />
        </div>
      </section>

      <div className={styles.content} data-ui="content">
        {/* The brief's order, after the bank's review: hero · three steps · offers · transfers, rates and the currency calculator in tabs
            · loans and deposits (calculator in a dialog) · Mycredo, the colourful pause between the text sections · products · რჩეული · banker and booking.
            Taken off: the Mastercard block, community, FAQ and the contact list. */}

        <section className={styles.section} id="steps" data-grid-section aria-labelledby="steps-heading">
          <Steps heading={<div className={styles.headingRow}>
            <div className={`${styles.sectionHeading} ${styles.typeTitle}`}>
              <h2 id="steps-heading">როგორ ხდები მომხმარებელი</h2>
            </div>
            <BookCall link />
          </div>} />
        </section>

        <section className={styles.section} id="offers" data-grid-section aria-labelledby="offers-heading">
          <div className={styles.headingRow}>
            <div className={`${styles.sectionHeading} ${styles.typeTitle}`}>
              <h2 id="offers-heading">სპეციალური შეთავაზებები</h2>
            </div>
            <MoreLink href={ALL_OFFERS}>ყველა შეთავაზება</MoreLink>
          </div>
          <Offers />
        </section>

        <section className={styles.section} id="transfers" data-grid-section aria-labelledby="transfers-heading">
          <div className={`${styles.sectionHeading} ${styles.typeTitle}`}>
            <h2 id="transfers-heading">გზავნილები და ვალუტის კურსები</h2>
          </div>
          <Transfers />
        </section>

        <section className={styles.section} id="loans" data-grid-section aria-labelledby="loans-heading">
          <div className={`${styles.sectionHeading} ${styles.typeTitle}`}>
            <h2 id="loans-heading">სესხები და ანაბრები</h2>
          </div>
          <LoansDeposits />
          <CalculatorDialog />
        </section>

        <AppPlace at="between"><AppShowcase id="mycredo" title="მართე ფინანსები Mycredo-თი" className={styles.appBanner} switchable={false} /></AppPlace>

        <section className={styles.section} id="products" data-grid-section aria-labelledby="products-heading">
          <div className={styles.headingRow}>
            <div className={`${styles.sectionHeading} ${styles.typeTitle}`}>
              <h2 id="products-heading">პროდუქტები და სერვისები</h2>
            </div>
            <MoreLink href={ALL_SERVICES_URL}>ყველა სერვისი</MoreLink>
          </div>
          <Products />
        </section>

        <AppPlace at="end"><AppShowcase id="mycredo" title="მართე ფინანსები Mycredo-თი" className={styles.appBanner} switchable={false} /></AppPlace>

        <Rcheuli className={styles.rcheuliBlock} />

        <Booking />

        <footer className={styles.footer}>
          <a href="/#site-top">კრედო ბანკი</a>
          <span className={styles.footerLinks}>
            <a href={FACEBOOK_URL} target="_blank" rel="noreferrer">ემიგრანტების Facebook გვერდი <span aria-hidden="true">↗</span></a>
            <a href={SOURCE_URL} target="_blank" rel="noreferrer">მიმდინარე გვერდი <span aria-hidden="true">↗</span></a>
          </span>
          {/* the licence of the head in step 2 asks for this line */}
          <p className={styles.credit}>3D სკანი: „Infinite“ — Lee Perry-Smith (Infinite Realities), <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a></p>
        </footer>
      </div>
    </main>
    <PageVersion />
    <GridReview />
  </div>;
}
