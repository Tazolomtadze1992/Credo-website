// The Georgian expats page from github.com/Hellstaber/credo-web (app/expats, commit 4c257f7, 23 Dec 2026), turned from TypeScript
// into this site's plain JSX. Its parts are in ./ka; the menu is this site's own. The other folders here belong to the earlier English page,
// now at /expats-en, and some of their parts are used by other pages.
import HeaderSwitch from '../../components/nav-variants/HeaderSwitch';
import { ExpatsHero } from './ka/Expats';
import OpenAccount from './ka/OpenAccount';
import Offers from './ka/Offers';
import Packages from './ka/Packages';
import { DownloadMycredo, ProductsServices } from './ka/Sections';
import LoansDeposits from './ka/LoansDeposits';
import TransfersExchange from './ka/TransfersExchange';
import Centers from './ka/Centers';
import Booking from './ka/booking/Booking';
import SiteFooter, { HeadScanCredit } from '../../components/SiteFooter';
import GridOverlays from './ka/GridOverlays';
import { OFFERS_HREF, PROMOTIONS } from './ka/data.mjs';
import theme from './ka/Theme.module.css';

export const metadata = {
  title: 'კრედო ექსპატებისთვის · კრედო ბანკი',
  description: 'სპეციალური პირობები და ექსპატ სერვისცენტრები საქართველოში მცხოვრები უცხოელებისთვის.',
};

export default function ExpatsPage() {
  return <>
    <HeaderSwitch />
    <div className={theme.theme}>
      <main>
        <ExpatsHero />
        <OpenAccount />
        <Offers id="offers" offers={PROMOTIONS} allHref={OFFERS_HREF} />
        <Packages />
        <ProductsServices />
        <LoansDeposits />
        <DownloadMycredo />
        <TransfersExchange />
        <Centers />
        <Booking />
      </main>
      <GridOverlays />
    </div>
    <SiteFooter room dial facebook="https://www.facebook.com/CredoBankforExpats"><HeadScanCredit /></SiteFooter>
  </>;
}
