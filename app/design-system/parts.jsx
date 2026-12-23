'use client';

// The shared parts (components/), live: press them, type in them.
import { useId, useState } from 'react';
import Actions from '../../components/Actions';
import Button from '../../components/Button';
import { CardList, DayaviCard, OfferCard, PartnerCard } from '../../components/Cards';
import Field, { FieldBox } from '../../components/Field';
import Flag from '../../components/Flag';
import * as icons from '../../components/icons';
import LiveIcon, { KINDS } from '../../components/LiveIcon';
import Menu, { MenuRow } from '../../components/Menu';
import MoreLink from '../../components/MoreLink';
import SectionHeading from '../../components/SectionHeading';
import SectionTabs from '../../components/SectionTabs';
import Select from '../../components/Select';
import { RadioSwitch } from '../../components/Switch';
import TickBox from '../../components/TickBox';
import When from '../emigrants/booking/When';
import { countries, topics } from '../emigrants/emigrants-data.mjs';
import { COVER as OFFER_PHOTO } from '../promotions/bank-offer-card';
import { logoOf } from '../promotions/promo-card';
import { COVER as DAYAVI_PHOTO } from '../promotions/promo-dayavi';
import { CalculatorWindow, Converter } from '../emigrants/rates/RateCalculator';
import { TABS } from '../emigrants/sections/Transfers';
import d from './design-system.module.css';

function LiveTabs() {
  const [tab, setTab] = useState('send');
  return <SectionTabs tabs={TABS} value={tab} onChange={setTab} id="ds-tabs" label="Tabs" />;
}

const TERMS = [{ id: 3, label: '3 თვე', off: true }, { id: 6, label: '6 თვე' }, { id: 12, label: '12 თვე' }, { id: 24, label: '24 თვე' }];
function LiveRadios() {
  const [term, setTerm] = useState(12);
  return <div role="radiogroup" aria-label="ვადა"><RadioSwitch wide name={useId()} options={TERMS} value={term} onChange={setTerm} /></div>;
}

// How a field looks in each state, held still by giving it that state's own tokens
const STATES = [
  ['At rest', {}],
  ['Under the pointer', { '--edge': '1px', '--edge-color': 'var(--color-edge-hover)' }],
  ['While you type', { '--edge': '1.5px', '--edge-color': 'var(--color-edge-focus)', '--color-surface': 'var(--color-raised)' }],
  ['With a mistake', { '--edge': '1.5px', '--edge-color': 'var(--color-error)' }],
];

function LiveFields() {
  const [country, setCountry] = useState('gr'), [day, setDay] = useState(null), [time, setTime] = useState('');
  const dial = countries.find(c => c.id === country)?.dial;
  return <div className={`${d.fields} ${d.stacked}`}>
    <Field label="ქვეყანა"><Select value={country} onChange={setCountry} placeholder="აირჩიე ქვეყანა" options={countries.map(c => [c.id, c.name])} /></Field>
    <Field label="ტელეფონი"><FieldBox before={dial}><input type="tel" autoComplete="off" placeholder=" " /></FieldBox></Field>
    <When label="დღე და საათი" day={day} time={time} onChange={(nextDay, nextTime) => { setDay(nextDay); setTime(nextTime); }} />
    <Field label="თანხა"><FieldBox large after="₾"><input inputMode="numeric" autoComplete="off" defaultValue="10 000" /></FieldBox></Field>
  </div>;
}

function LiveWindow() {
  const [open, setOpen] = useState(false);
  return <div><Button variant="secondary" onClick={() => setOpen(true)}>Open the window</Button><CalculatorWindow open={open} onClose={() => setOpen(false)} /></div>;
}

// The cards, in every state an offer can be in. The words are samples from the offers data.
const left = days => ({ text: `დარჩა ${days} დღე`, urgent: days < 7 }), over = { text: 'დასრულდა 30 ნოემბერს', ended: true };
const DAYAVI = '/promotions?tab=dayavi', SHOPS = '/promotions?tab=partners';
const offerCards = <CardList>
  <OfferCard href="/promotions" title="დაიბრუნე 20% კარტლისის ქსელში Mastercard-ით" photo={OFFER_PHOTO.b1} end={left(14)} />
  <OfferCard href="/promotions" title="უფასო საერთაშორისო გადარიცხვა SWIFT-ით" photo={OFFER_PHOTO.b9} end={left(3)} />
  <OfferCard href="/promotions" title="ზრდადი ანაბარი გაზრდილი განაკვეთით" photo={OFFER_PHOTO.b8} end={over} />
</CardList>;
const dayaviCards = <CardList>
  <DayaviCard href={DAYAVI} title="ტელევიზორები - მეორე ნახევარფასად" photo={DAYAVI_PHOTO.o4} logo={logoOf('technoboom')} shop="Technoboom" terms={['4 თვემდე', 'ონლაინ']} end={left(28)} />
  <DayaviCard href={DAYAVI} title="თმის ტექნიკა 15% ფასდაკლებით" photo={DAYAVI_PHOTO.o5} logo={logoOf('senses')} shop="Senses" keepz terms={['6 თვემდე', 'მაღაზიებში']} end={left(3)} />
  <DayaviCard href={DAYAVI} title="სმარტფონები 8 თვემდე განვადებით" photo={DAYAVI_PHOTO.o3} logo={logoOf('ispace')} shop="iSpace" keepz terms={['8 თვემდე', 'მაღაზიებში']} end={over} />
</CardList>;
const partnerCards = <CardList>
  <PartnerCard href={SHOPS} shop="Senses" logo={logoOf('senses')} keepz terms={['და-ყა-ვი 6 თვემდე', 'მაღაზიებში']} />
  <PartnerCard href={SHOPS} shop="Alta" logo={logoOf('alta')} terms={['და-ყა-ვი 10 თვემდე', 'ონლაინ']} />
  <PartnerCard href={SHOPS} shop="ლოგოს გარეშე" keepz terms={['სტანდარტული განვადება', 'მაღაზიებში']} />
</CardList>;

export const PARTS = [
  { name: 'Section title', code: 'SectionHeading', rules: ['Alone, without an intro', 'A link may stand on its right'], live: <SectionHeading alone id="ds-heading" title="სპეციალური შეთავაზებები"><MoreLink href="/emigrants#offers">ყველა შეთავაზება</MoreLink></SectionHeading> },
  { name: 'Button', rules: ['Coral for the one main action', 'Light blue for the rest', 'One size, 44 high', 'Capitals, from the style: type the words as usual'], live: <div className={d.row}>
    <Button>მოითხოვე კონსულტაცია</Button><Button variant="secondary">გამოთვალე</Button></div> },
  { name: 'Link', code: 'MoreLink', rules: ['Goes to another page', 'Blue, ends in an arrow when it stands alone'], live: <div><MoreLink href="/emigrants#transfers">ტარიფები და პირობები</MoreLink></div> },
  { name: 'Button and link', code: 'Actions', rules: ['The link is quieter, words only'], live: <Actions><Button variant="secondary">გამოთვალე</Button><MoreLink plain href="/emigrants#loans">გაიგე მეტი</MoreLink></Actions> },
  { name: 'Tabs', code: 'SectionTabs', rules: ['One word in each, as wide as its word', '36 high, smaller than a button', 'The white pill slides, arrow keys jump'], live: <LiveTabs /> },
  { name: 'A few answers', code: 'RadioSwitch', rules: ['The same look in a form, 44 high and equally wide', 'What can’t be picked is pale'], live: <div className={d.narrow}><LiveRadios /></div> },
  { name: 'Field', rules: ['Its name above, never inside', 'White while you are in it'], live: <div className={d.fields}>
    {STATES.map(([name, style]) => <div key={name} style={style}><Field label={name}><input defaultValue="ნინო" autoComplete="off" /></Field></div>)}</div> },
  { name: 'What a field can hold', code: 'Select, When, FieldBox', rules: ['A list opens in our own menu', 'A day and an hour are one field'], live: <LiveFields /> },
  // drawn open, in its place: the real one opens over the page
  { name: 'Menu', rules: ['A tick on the picked row'], live: <div inert><Menu open className={d.menu}>{topics.slice(0, 4).map((topic, i) => <MenuRow key={topic} on={i === 1}>{topic}</MenuRow>)}</Menu></div> },
  { name: 'Tick box', code: 'TickBox', rules: ['Blue when ticked'], live: <div className={d.narrow}><TickBox defaultChecked>ვეთანხმები ჩემი პერსონალური მონაცემების დამუშავებას.</TickBox></div> },
  { name: 'Calculator', code: 'Converter', rules: ['The answer and its facts in rows', 'All numbers in one size'], live: <div className={d.narrow}><Converter cta={false} /></div> },
  { name: 'Window', rules: ['In the middle, or from the bottom on a phone', 'One button, always in view'], live: <LiveWindow /> },
  { name: 'Offer card', code: 'OfferCard', rules: ['The whole card is the link', 'Red in the last six days', 'A gray pill once it is over'], live: offerCards },
  { name: 'და-ყა-ვი card', code: 'DayaviCard', rules: ['The shop’s logo is its name', 'Keepz when the shop takes it', 'Opens a window'], live: dayaviCards },
  { name: 'Partner card', code: 'PartnerCard', rules: ['The logo is the picture', 'A shop sign when there is no logo', 'Opens a window'], live: partnerCards },
  { name: 'Moving icons', code: 'LiveIcon', rules: ['They move once, when the pointer comes'], live: <ul className={d.icons}>{KINDS.map(kind => <li key={kind} data-cell=""><LiveIcon kind={kind} /><code>{kind}</code></li>)}</ul> },
  { name: 'Small signs', code: 'icons', rules: ['The colour of the words beside them'], live: <ul className={d.icons}>{Object.entries(icons).map(([name, Icon]) => <li key={name}><Icon /><code>{name}</code></li>)}</ul> },
  { name: 'Flag', rules: ['Always with its name'], live: <ul className={d.icons}>{countries.filter(c => c.id !== 'other').slice(0, 6).map(c => <li key={c.id}><Flag id={c.id} /><span lang="ka">{c.name}</span></li>)}</ul> },
];
