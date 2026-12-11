import AppShowcase from '../../components/AppShowcase';
import SiteHeader from '../../components/SiteHeader';
import TransferGlobe from '../../components/TransferGlobe';
import BookingForm from './booking-form';
import ProductsVariants from './products/ProductsVariants';
import RatesVariants from './rates/RatesVariants';
import RcheuliVariants from './rcheuli/RcheuliVariants';
import StepsVariants from './steps/StepsVariants';
import Calculators from './sections/Calculators';
import CardBlock from './sections/CardBlock';
import Community from './sections/Community';
import Contact from './sections/Contact';
import Deposits from './sections/Deposits';
import Loans from './sections/Loans';
import Transfers from './sections/Transfers';
import Faq from './sections/Faq';
import Offers, { ALL_OFFERS } from './sections/Offers';
import RemoteService from './sections/RemoteService';
import { FACEBOOK_URL, SOURCE_URL, heroCampaign } from './emigrants-data.mjs';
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
            <a className="action" href="#booking">დაჯავშნე ვიდეოზარი</a>
            <a className={styles.textLink} href="#offers">ნახე შეთავაზებები <Icon kind="arrow" size={18} /></a>
          </div>
        </div>
        <div className={styles.globeStage}>
          <TransferGlobe />
        </div>
      </section>

      <div className={styles.content}>
        {/* Order follows the brief: 1 hero · 2 remote service · 3 offers · 4 transfers · 5 rates · 6 loans · 7 deposits
            · 8 calculators · 9 products · 10 card · 11 Mycredo · 12 რჩეული · 13 banker and booking · 14 contact
            · 15 community · 16 FAQ. */}

        <section className={styles.section} aria-labelledby="remote-heading">
          <div className={styles.sectionHeading}>
            <h2 id="remote-heading">მომსახურება დისტანციურად</h2>
            <p>რეგისტრაცია, იდენტიფიკაცია და მომსახურება — ბანკირთან ვიდეოზარით, სახლიდან გაუსვლელად.</p>
          </div>
          <RemoteService>
            <StepsVariants initial={query?.steps} initialBook={query?.book} action={<>
              <a className="action" href="#booking">დაჯავშნე ვიდეოზარი</a>
              <p>უკვე მომხმარებელი ხარ? <a href="#mycredo">შედი Mycredo-ში</a> ან დაჯავშნე ზარი ახალი მომსახურებისთვის.</p>
            </>} />
          </RemoteService>
        </section>

        <section className={styles.section} id="offers" aria-labelledby="offers-heading">
          <div className={styles.headingRow}>
            <div className={styles.sectionHeading}>
              <h2 id="offers-heading">სპეციალური შეთავაზებები</h2>
              <p>მიმდინარე შეთავაზებები ემიგრანტებისთვის.</p>
            </div>
            <a className={styles.textLink} href={ALL_OFFERS}>ყველა შეთავაზება <Icon kind="arrow" size={18} /></a>
          </div>
          <Offers />
        </section>

        <section className={styles.section} id="transfers" aria-labelledby="transfers-heading">
          <div className={styles.sectionHeading}>
            <h2 id="transfers-heading">ფულადი გზავნილები</h2>
            <p>აირჩიე ქვეყანა და ნახე, რომელი სისტემით, რა ვალუტით და რა საკომისიოთ გადის თანხა.</p>
          </div>
          <Transfers initial={query?.transfers} />
        </section>

        <section className={styles.section} id="rates" aria-labelledby="rates-heading">
          <RatesVariants initial={query?.rates} heading={<div className={styles.sectionHeading}>
            <h2 id="rates-heading">ვალუტის კურსები</h2>
            <p>გადაცვალე Mycredo-ში, ფილიალზე უკეთეს კურსად — საზღვარგარეთიდანაც.</p>
          </div>} />
        </section>

        <section className={styles.section} id="loans" aria-labelledby="loans-heading">
          <div className={styles.sectionHeading}>
            <h2 id="loans-heading">სესხები ემიგრანტებისთვის</h2>
            <p>სესხი საქართველოში, საზღვარგარეთ მიღებული შემოსავლით.</p>
          </div>
          <Loans initial={query?.loans} />
        </section>

        <section className={styles.section} id="deposits" aria-labelledby="deposits-heading">
          <div className={styles.sectionHeading}>
            <h2 id="deposits-heading">ანაბრები ემიგრანტებისთვის</h2>
            <p>დააგროვე საქართველოში, ლარში, დოლარში ან ევროში.</p>
          </div>
          <Deposits initial={query?.deposits} />
        </section>

        <section className={styles.section} id="calculators" aria-labelledby="calc-heading">
          <div className={styles.sectionHeading}>
            <h2 id="calc-heading">გამოთვალე</h2>
            <p>სესხის შენატანი, ანაბრის სარგებელი და ვალუტის გადაცვლა — ერთ ადგილას.</p>
          </div>
          <Calculators />
        </section>

        <section className={styles.section} aria-labelledby="products-heading">
          <div className={styles.sectionHeading}>
            <h2 id="products-heading">პროდუქტები და სერვისები</h2>
          </div>
          <ProductsVariants initial={query?.products} />
        </section>

        <section className={styles.section} id="card" aria-labelledby="card-heading">
          <CardBlock />
        </section>

        <AppShowcase id="mycredo" title="მართე ფინანსები Mycredo-თი" className={styles.appBanner} switchable={false} />

        <RcheuliVariants initial={query?.rcheuli} className={styles.rcheuliBlock} />

        <section className={`${styles.section} ${styles.booking}`} id="booking" aria-labelledby="booking-heading">
          <div className={styles.bookingCopy}>
            <h2 id="booking-heading">პირადი ბანკირი და კონსულტაცია</h2>
            <p>გვითხარი, რა გაინტერესებს და როდის გცალია — ბანკირი დაგიკავშირდება ზარით, WhatsApp-ით ან Telegram-ით.</p>
            <p className={styles.bookingNote}>ვიდეოზარი თუ დაგჭირდება, ბმულს არჩეულ არხზე გამოგიგზავნით.</p>
          </div>
          <BookingForm />
        </section>

        <section className={styles.section} id="contact" aria-labelledby="contact-heading">
          <div className={styles.sectionHeading}>
            <h2 id="contact-heading">დაგვიკავშირდი</h2>
            <p>ყველა ოფიციალური არხი, სამუშაო საათებით.</p>
          </div>
          <Contact />
        </section>

        <section className={styles.section} id="community" aria-labelledby="community-heading">
          <div className={styles.sectionHeading}>
            <h2 id="community-heading">ემიგრანტების საზოგადოება</h2>
            <p>ოფიციალური გვერდები და ჯგუფები, სადაც პირველი იგებ სიახლეებს.</p>
          </div>
          <Community initial={query?.community} />
        </section>

        <section className={styles.section} id="faq" aria-labelledby="faq-heading">
          <div className={styles.sectionHeading}>
            <h2 id="faq-heading">ხშირად დასმული კითხვები</h2>
          </div>
          <Faq />
        </section>

        <footer className={styles.footer}>
          <a href="/#site-top">კრედო ბანკი</a>
          <span className={styles.footerLinks}>
            <a href={FACEBOOK_URL} target="_blank" rel="noreferrer">ემიგრანტების Facebook გვერდი <span aria-hidden="true">↗</span></a>
            <a href={SOURCE_URL} target="_blank" rel="noreferrer">მიმდინარე გვერდი <span aria-hidden="true">↗</span></a>
          </span>
          <p className={styles.credit}>3D სკანი: „Infinite“ — Lee Perry-Smith (Infinite Realities), <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a></p>
        </footer>
      </div>
    </main>
  </div>;
}
