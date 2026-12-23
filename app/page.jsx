'use client';

import { useState } from 'react';
import { CardArt } from '../components/DesignArt';
import AppShowcase from '../components/AppShowcase';
import HeaderSwitch from '../components/nav-variants/HeaderSwitch';
import TransferGlobe from '../components/TransferGlobe';
import NewsSection from '../components/NewsSection';
import BankCard3D from '../components/BankCard3D';
import SavingsGoal from '../components/SavingsGoal';
import ProductCard from '../components/ProductCard';
import SplitPayment from '../components/SplitPayment';
import SharedBentoBackground from '../components/SharedBentoBackground';
import LoanRibbonBackground from '../components/LoanRibbonBackground';
import { ArtStage, CredoPhoneVideo } from '../components/LoanCardArtwork';
import Button from '../components/Button';
import MoreLink from '../components/MoreLink';
import SectionHeading from '../components/SectionHeading';
import Window from '../components/Window';
import SiteFooter from '../components/SiteFooter';
import { Caret } from '../components/icons';
import { Big as Calculator } from './emigrants/calculators/polished/Calculator';
import Products from './emigrants/products/Products';
import Branches from './home/Branches';
import Offers from './home/Offers';
import { ALL_SERVICES, homeProducts } from './home/products-data.mjs';
import h from './home/home.module.css';

export default function Home() {
  const [tab, setTab] = useState('loan');
  const [dialog, setDialog] = useState('');
  // A card of the bento opens its tab of the calculator
  function explore(next) {
    setTab(next);
    document.getElementById('calculator').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    requestAnimationFrame(() => document.getElementById(`calculator-${next}`).focus({ preventScroll: true }));
  }
  return <>
    <a className="skip-link" href="#products">გადადით მთავარ შინაარსზე</a>
    <HeaderSwitch />
    <main id="top" className={h.main}>
      <section className={h.hero} aria-labelledby="hero-title">
        <div>
          <h1 id="hero-title">ავტო სესხი</h1>
          <p className={h.lead}>შეიძინე ახალი ან მეორადი ავტომობილი მარტივი პირობებით და მართე განაცხადი შენთვის მოსახერხებლად.</p>
          <Button className={h.action} href="/auto-loan">გაიგე მეტი</Button>
        </div>
        <img className={h.photo} src="/assets/2fed6.png" alt="ნარინჯისფერი ავტომობილი ქალაქის ქუჩაზე" fetchPriority="high" />
        {/* until there is a second campaign */}
        <div className={h.turn} role="group" aria-label="კამპანიის ნავიგაცია"><button type="button" disabled aria-label="წინა კამპანია"><Caret back /></button><button type="button" disabled aria-label="შემდეგი კამპანია"><Caret /></button></div>
      </section>

      <section className={h.section} id="products" aria-labelledby="products-title"><SectionHeading id="products-title" title="იპოვე შენთვის საჭირო პროდუქტი" /><div className="product-grid">
        <ProductCard kind="loan" title="მიიღე სესხი სახლიდან გაუსვლელად" background={<LoanRibbonBackground />} onExplore={() => explore('loan')}><ArtStage width={733} height={698}><CredoPhoneVideo /></ArtStage></ProductCard>
        <ProductCard kind="split" title="და-ყა-ვი შენს ტემპში" onExplore={() => window.location.assign('/prototypes/dayavi')}><SplitPayment /></ProductCard>
        <SavingsGoal onExploreSavings={() => explore('deposit')} onJoinFamily={() => window.location.assign('https://credobank.ge/products/current-account')} />
        <ProductCard kind="card" title="ბარათი ყოველდღიური ფინანსებისთვის" onExplore={() => setDialog('ბარათი ყოველდღიური ფინანსებისთვის')}><BankCard3D><div className="bank-card-art"><ArtStage width={244} height={387}><CardArt /></ArtStage></div></BankCard3D></ProductCard>
        <ProductCard kind="transfer" title="გააგზავნე და მიიღე ფული საზღვარგარეთ" onExplore={() => explore('currency')}><TransferGlobe /></ProductCard>
        <SharedBentoBackground />
      </div></section>

      <section className={h.section} id="offers" aria-labelledby="offers-title">
        <SectionHeading id="offers-title" title="სპეციალური შეთავაზებები"><MoreLink href="/promotions">ყველა შეთავაზება</MoreLink></SectionHeading>
        <Offers />
      </section>

      <AppShowcase className={h.banner} title="ყველა შენი საბანკო საქმე ერთ სივრცეში" switchable={false} />

      <section className={h.section} id="calculator" aria-labelledby="calculator-title">
        <SectionHeading id="calculator-title" title="გამოთვალე მარტივად" />
        <Calculator id="calculator" loan="consumer" tab={tab} onTab={setTab} />
      </section>

      <section className={h.section} id="services" aria-labelledby="services-title">
        <SectionHeading id="services-title" title="პროდუქტები და სერვისები"><MoreLink href={ALL_SERVICES}>ყველა სერვისი</MoreLink></SectionHeading>
        <Products items={homeProducts} />
      </section>

      <NewsSection />

      <section className={h.section} id="branches" aria-labelledby="branches-title">
        <SectionHeading id="branches-title" title="სერვისცენტრები" />
        <Branches />
      </section>
    </main>
    <SiteFooter dial />
    <Window open={Boolean(dialog)} onClose={() => setDialog('')} title={dialog} foot={() => <Button onClick={() => setDialog('')}>დახურვა</Button>}>
      <p className={h.window}>ეს დიზაინის ინტერაქტიული პროტოტიპია. საბანკო განაცხადის გაგზავნა და აპის გადმოწერის პროცესი მოგვიანებით დაემატება.</p>
    </Window>
  </>;
}
