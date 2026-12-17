// რჩეული, Credo's premium tier: its silver card and the four benefits, details included.
import Actions from '../../../components/Actions';
import Button from '../../../components/Button';
import MoreLink from '../../../components/MoreLink';
import SectionHeading from '../../../components/SectionHeading';
import { RCHEULI_URL } from '../emigrants-data.mjs';
import Card from './Card';
import r from './rcheuli.module.css';

const ABOUT_URL = 'https://credobank.ge/rcheuli';
const external = { target: '_blank', rel: 'noreferrer' };

const BENEFITS = [
  { title: 'უფასო პრემიუმ ბარათი', text: 'ინდივიდუალური ლიმიტები და ლაუნჯები აეროპორტებში' },
  { title: 'მეტი სარგებელი ანაბრებზე', text: 'განსაკუთრებული განაკვეთები რჩეულებისთვის' },
  { title: 'სპეციალური პირობები სესხებზე', text: 'შენზე მორგებული საკრედიტო პროდუქტები' },
  { title: 'კონსიერჟი და პირადი ბანკირი', text: 'მოგზაურობა, საჩუქრები და მომსახურება რიგის გარეშე' },
];

export default function Rcheuli({ className }) {
  return <section className={`${className} ${r.lounge}`} aria-labelledby="rcheuli-heading">
    <div className={r.words}>
      <SectionHeading id="rcheuli-heading" title="გახდი რჩეული" alone />
      <ul className={r.details}>{BENEFITS.map(b => <li key={b.title}><h3>{b.title}</h3><p>{b.text}</p></li>)}</ul>
      <Actions className={r.actions}>
        <Button variant="secondary" href={RCHEULI_URL} {...external}>შეავსე განაცხადი</Button>
        <MoreLink plain href={ABOUT_URL}>გაიგე მეტი</MoreLink>
      </Actions>
    </div>
    <Card label="კრედო რჩეულის Visa Platinum ბარათი" />
  </section>;
}
