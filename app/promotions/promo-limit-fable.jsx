// The და-ყა-ვი limit in an offer's window: one gray plate with the photo's corners. The sum is the only big thing;
// under it the three ways to choose from (not steps, so no numbers), each a whole row that presses and ends in an arrow.
import { LIMIT_URL } from './promo-dayavi';
import s from './promo-limit-fable.module.css';

const icon = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
// the globe is the card's own drawing (promo-card.jsx)
const Globe = () => <svg {...icon}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
const Phone = () => <svg {...icon}><rect x="6.5" y="2.5" width="11" height="19" rx="3" /><path d="M10.75 18h2.5" /></svg>;
const Pin = () => <svg {...icon}><path d="M12 21.5s7-6.1 7-11.5a7 7 0 0 0-14 0c0 5.4 7 11.5 7 11.5Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
const Arrow = () => <svg className={s.arrow} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

const out = { target: '_blank', rel: 'noopener' };

export function LimitFable() {
  return <section className={s.root} aria-labelledby="sheet-limit">
    <h3 id="sheet-limit" className={s.head}>
      <span className={s.sum}>12&nbsp;000&nbsp;₾-მდე</span>{' '}
      და-ყა-ვის ლიმიტი წინასწარ, ნებისმიერი ტიპის შემოსავლით
    </h3>
    <ul className={s.ways}>
      <li><a className={s.way} href={LIMIT_URL}><Globe /><span>კრედო ბანკის ვებ-გვერდზე</span><Arrow /></a></li>
      <li><a className={s.way} href="https://onelink.to/mycredo" {...out}><Phone /><span>mycredo მობაილ ბანკში</span><Arrow /></a></li>
      <li><a className={s.way} href="https://credobank.ge/contact" {...out}><Pin /><span>სასურველ სერვისცენტრში</span><Arrow /></a></li>
    </ul>
  </section>;
}
