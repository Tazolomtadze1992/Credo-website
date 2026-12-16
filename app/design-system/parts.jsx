'use client';

// The shared parts (components/), live: press them, type in them.
import { useId, useState } from 'react';
import Actions from '../../components/Actions';
import Button from '../../components/Button';
import Field, { FieldBox } from '../../components/Field';
import Flag from '../../components/Flag';
import * as icons from '../../components/icons';
import LiveIcon, { KINDS } from '../../components/LiveIcon';
import Menu, { MenuRow } from '../../components/Menu';
import MoreLink from '../../components/MoreLink';
import SectionHeading from '../../components/SectionHeading';
import Select from '../../components/Select';
import Switch, { RadioSwitch } from '../../components/Switch';
import TickBox from '../../components/TickBox';
import When from '../emigrants/booking/When';
import { countries, topics } from '../emigrants/emigrants-data.mjs';
import { CalculatorWindow, Converter } from '../emigrants/rates/RateCalculator';
import { TABS } from '../emigrants/sections/Transfers';
import d from './design-system.module.css';

function LiveTabs() {
  const [tab, setTab] = useState('send');
  return <Switch tabs={TABS} value={tab} onChange={setTab} id="ds-tabs" label="Tabs" />;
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
  return <div><Button variant="secondary" size="small" onClick={() => setOpen(true)}>Open the window</Button><CalculatorWindow open={open} onClose={() => setOpen(false)} /></div>;
}

export const PARTS = [
  { name: 'Section title', code: 'SectionHeading', rules: ['Alone, without an intro', 'A link may stand on its right'], live: <SectionHeading alone id="ds-heading" title="სპეციალური შეთავაზებები"><MoreLink href="/emigrants#offers">ყველა შეთავაზება</MoreLink></SectionHeading> },
  { name: 'Button', rules: ['Coral for the one main action', 'Light blue for the rest', 'Small inside a cell'], live: <div className={d.row}>
    <Button>მოითხოვე კონსულტაცია</Button><Button variant="secondary">გაიგე მეტი</Button><Button variant="secondary" size="small">გამოთვალე</Button></div> },
  { name: 'Link', code: 'MoreLink', rules: ['Goes to another page', 'Blue, ends in an arrow'], live: <div><MoreLink href="/emigrants#transfers">ტარიფები და პირობები</MoreLink></div> },
  { name: 'Button and link', code: 'Actions', rules: ['The link is quieter'], live: <Actions><Button variant="secondary" size="small">გამოთვალე</Button><MoreLink href="/emigrants#loans">გაიგე მეტი</MoreLink></Actions> },
  { name: 'Tabs', code: 'Switch', rules: ['All equally wide', 'The white pill slides, arrow keys jump'], live: <LiveTabs /> },
  { name: 'A few answers', code: 'RadioSwitch', rules: ['The same switch, in a form', 'What can’t be picked is pale'], live: <div className={d.narrow}><LiveRadios /></div> },
  { name: 'Field', rules: ['Its name above, never inside', 'White while you are in it'], live: <div className={d.fields}>
    {STATES.map(([name, style]) => <div key={name} style={style}><Field label={name}><input defaultValue="ნინო" autoComplete="off" /></Field></div>)}</div> },
  { name: 'What a field can hold', code: 'Select, When, FieldBox', rules: ['A list opens in our own menu', 'A day and an hour are one field'], live: <LiveFields /> },
  // drawn open, in its place: the real one opens over the page
  { name: 'Menu', rules: ['A tick on the picked row'], live: <div inert><Menu open className={d.menu}>{topics.slice(0, 4).map((topic, i) => <MenuRow key={topic} on={i === 1}>{topic}</MenuRow>)}</Menu></div> },
  { name: 'Tick box', code: 'TickBox', rules: ['Blue when ticked'], live: <div className={d.narrow}><TickBox defaultChecked>ვეთანხმები ჩემი პერსონალური მონაცემების დამუშავებას.</TickBox></div> },
  { name: 'Calculator', code: 'Converter', rules: ['One big number is the answer', 'The total is Strong'], live: <div className={d.narrow}><Converter cta={false} /></div> },
  { name: 'Window', rules: ['In the middle, or from the bottom on a phone', 'One button, always in view'], live: <LiveWindow /> },
  { name: 'Moving icons', code: 'LiveIcon', rules: ['They move once, when the pointer comes'], live: <ul className={d.icons}>{KINDS.map(kind => <li key={kind} data-cell=""><LiveIcon kind={kind} /><code>{kind}</code></li>)}</ul> },
  { name: 'Small signs', code: 'icons', rules: ['The colour of the words beside them'], live: <ul className={d.icons}>{Object.entries(icons).map(([name, Icon]) => <li key={name}><Icon /><code>{name}</code></li>)}</ul> },
  { name: 'Flag', rules: ['Always with its name'], live: <ul className={d.icons}>{countries.filter(c => c.id !== 'other').slice(0, 6).map(c => <li key={c.id}><Flag id={c.id} /><span lang="ka">{c.name}</span></li>)}</ul> },
];
