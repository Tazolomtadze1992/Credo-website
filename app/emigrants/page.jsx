import AppShowcase from '../../components/AppShowcase';
import SiteHeader from '../../components/SiteHeader';
import TransferGlobe from '../../components/TransferGlobe';
import BookingForm from './booking-form';
import ProductsVariants from './products/ProductsVariants';
import RcheuliVariants from './rcheuli/RcheuliVariants';
import BookCall from './sections/BookCall';
import CalculatorDialog from './sections/Calculators';
import Contact from './sections/Contact';
import LoansDeposits from './sections/LoansDeposits';
import MoreLink from './sections/more-link';
import Transfers from './sections/Transfers';
import Offers from './sections/Offers';
import { ALL_OFFERS, ALL_SERVICES_URL, FACEBOOK_URL, SOURCE_URL, heroCampaign } from './emigrants-data.mjs';
import styles from './emigrants.module.css';

export const metadata = {
  title: 'ემიგრანტებისთვის · კრედო ბანკი',
  description: 'გახდი კრედო ბანკის მომხმარებელი საქართველოში ჩამოსვლის გარეშე — ვიდეობანკინგით.',
};

function Icon({ kind, size = 24 }) {
  const paths = {
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>;
}

export default async function EmigrantsPage({ searchParams }) {
  const query = await searchParams;
  return <div className={styles.root}>
    <a className="skip-link" href="#emigrants-main">მთავარ შინაარსზე გადასვლა</a>
    <SiteHeader />
    <main id="emigrants-main" className={styles.main}>
      <section className={styles.hero} aria-labelledby="emigrants-title">
        <div className={styles.heroCopy}>
          {/* The campaign copy comes from one CMS slot (heroCampaign); the two buttons stay. */}
          <p className={styles.eyebrow}>{heroCampaign.eyebrow}</p>
          <h1 id="emigrants-title">{heroCampaign.title}</h1>
          <p className={styles.lede}>{heroCampaign.text}</p>
          <div className={styles.heroActions}>
            <BookCall />
            <a className={styles.textLink} href="#offers">ნახე შეთავაზებები <Icon kind="arrow" size={18} /></a>
          </div>
        </div>
        <div className={styles.globeStage}>
          <TransferGlobe network="georgia" />
        </div>
      </section>

      <div className={styles.content}>
        {/* The brief's order, after the bank's review: hero · offers · transfers, rates and the currency calculator in tabs
            · loans and deposits (calculator in a dialog) · products · Mycredo · რჩეული · banker, booking and contacts.
            Taken off: the Mastercard block, community and FAQ; and, for now, the animated steps in ./steps (bring back
            with <StepsVariants> and the face-scan credit in the footer). */}

        <section className={styles.section} id="offers" aria-labelledby="offers-heading">
          <div className={styles.headingRow}>
            <div className={styles.sectionHeading}>
              <h2 id="offers-heading">სპეციალური შეთავაზებები</h2>
              <p>მიმდინარე შეთავაზებები ემიგრანტებისთვის.</p>
            </div>
            <MoreLink href={ALL_OFFERS}>ყველა შეთავაზება</MoreLink>
          </div>
          <Offers />
        </section>

        <section className={styles.section} id="transfers" aria-labelledby="transfers-heading">
          <div className={styles.sectionHeading}>
            <h2 id="transfers-heading">გზავნილები და ვალუტის კურსები</h2>
          </div>
          <Transfers initial={query?.transfers} initialRates={query?.rates} />
        </section>

        <section className={styles.section} id="loans" aria-labelledby="loans-heading">
          <div className={styles.sectionHeading}>
            <h2 id="loans-heading">სესხები და ანაბრები</h2>
          </div>
          <LoansDeposits initial={query?.loans} />
          <CalculatorDialog />
        </section>

        <section className={styles.section} aria-labelledby="products-heading">
          <div className={styles.headingRow}>
            <div className={styles.sectionHeading}>
              <h2 id="products-heading">პროდუქტები და სერვისები</h2>
            </div>
            <MoreLink href={ALL_SERVICES_URL}>ყველა სერვისი</MoreLink>
          </div>
          <ProductsVariants initial={query?.products} />
        </section>

        <AppShowcase id="mycredo" title="მართე ფინანსები Mycredo-თი" className={styles.appBanner} switchable={false} />

        <RcheuliVariants initial={query?.rcheuli} className={styles.rcheuliBlock} />

        <section className={`${styles.section} ${styles.booking}`} id="booking" tabIndex={-1} aria-labelledby="booking-heading">
          <div className={styles.bookingCopy}>
            <h2 id="booking-heading">პირადი ბანკირი და კონსულტაცია</h2>
          </div>
          <BookingForm />
          <div className={styles.bookingContact} id="contact">
            <h3 className={styles.subTitle}>დაგვიკავშირდი</h3>
            <Contact />
          </div>
        </section>

        <footer className={styles.footer}>
          <a href="/#site-top">კრედო ბანკი</a>
          <span className={styles.footerLinks}>
            <a href={FACEBOOK_URL} target="_blank" rel="noreferrer">ემიგრანტების Facebook გვერდი <span aria-hidden="true">↗</span></a>
            <a href={SOURCE_URL} target="_blank" rel="noreferrer">მიმდინარე გვერდი <span aria-hidden="true">↗</span></a>
          </span>
        </footer>
      </div>
    </main>
  </div>;
}
