'use client';

// The auto loan put together like the digital loan's page, from the same parts (the "New" version in DialKit, 23 Dec 2026): words, photo,
// button, terms, calculator, steps, partners, questions. The words and the numbers are this page's own (loan-data.mjs).
import { useId, useState } from 'react';
import Button from '../../components/Button';
import { Card, CardList } from '../../components/Cards';
import Field from '../../components/Field';
import LoanAnswer from '../../components/LoanAnswer';
import MoreLink from '../../components/MoreLink';
import SectionTabs from '../../components/SectionTabs';
import Select from '../../components/Select';
import { Amount } from '../emigrants/sections/Calculators';
import { ka } from '../emigrants/sections/loans-data.mjs';
import { Cells, Marks, Section } from '../loans/digital-loan/parts';
import c from '../loans/digital-loan/calculator.module.css';
import l from '../loans/digital-loan/layouts.module.css';
import p from '../loans/digital-loan/parts.module.css';
import { estimatePayment, products } from './loan-data.mjs';
import a from './auto-loan-new.module.css';

const TABS = [{ id: 'new', label: 'ახალი', panel: 'terms' }, { id: 'used', label: 'მეორადი', panel: 'terms' }, { id: 'cash', label: 'თანხა ავტოთი', panel: 'terms' }];
const TERMS = [12, 24, 36, 48, 60, 72];
const percent = v => `${ka(v)}%`;

const Apply = ({ product, ...rest }) => <Button href={product.application} target="_blank" rel="noreferrer" {...rest}>მოითხოვე სესხი</Button>;

const termsOf = product => [
  { label: 'წლიური განაკვეთი', value: percent(product.annual), after: '-დან', note: `ეფექტური ${percent(product.effective)}-\u2060დან` },
  { label: 'ვადა', value: '72 თვე', after: '-მდე', note: '12 თვიდან' },
  product.id === 'cash' ? { label: 'ანგარიშის მომსახურება', value: '1 ₾', after: ' თვეში' } : { label: 'თანამონაწილეობა', value: '0%', after: '-დან' },
  { label: 'გაცემის საკომისიო', value: '0%', note: 'მონიტორინგი 0,5\u00a0₾-\u2060დან' },
];

function Calculator({ product }) {
  const [amount, setAmount] = useState(30000), [months, setMonths] = useState(36), [left, setLeft] = useState(false), [still, setStill] = useState(true);
  const payment = estimatePayment(amount, months, product.annual), wrong = payment === null;
  return <div className={`${l.card} ${l.across}`} onKeyDownCapture={() => setStill(true)} onPointerDownCapture={() => setStill(false)}>
    <form className={`${c.ask} ${c.fields}`} onSubmit={e => { e.preventDefault(); document.activeElement.blur(); }}>
      <Amount label="სესხის თანხა" symbol="₾" value={amount} onChange={setAmount} error="შეიყვანე თანხა" wrong={left && wrong} onBlur={() => setLeft(true)} enterKeyHint="done" />
      <Field label="ვადა"><Select value={String(months)} options={TERMS.map(n => [String(n), `${n} თვე`])} onChange={v => setMonths(+v)} /></Field>
    </form>
    <div className={l.reply}>
      <LoanAnswer payment={wrong ? '–' : ka(payment, 2)} rate={percent(product.annual)} effective={percent(product.effective)} off={wrong} still={still} />
      <Apply product={product} />
    </div>
  </div>;
}

const PARTNERS = [
  { name: 'Solar Auto', image: 'Im0.png', href: 'https://solarauto.ge' },
  { name: 'E-Motions', image: 'Im1.png', href: 'https://e-motions.ge' },
  { name: 'Li Auto Georgia', image: 'Im2.png', href: 'https://www.facebook.com/liautogeorgia', square: true },
  { name: 'Sena Auto Group', image: 'Im3.png', href: 'https://senaautogroup.com' },
  { name: 'BYD Georgia', image: 'Im4.png', href: 'https://www.facebook.com/BYDGeorgia.Official', square: true },
];

const questionsOf = product => {
  const cash = product.id === 'cash';
  return [
    { q: 'რა ღირს მომსახურება?', a: 'გაცემის საკომისიო 0%-ია, მონიტორინგის 0,5 ₾-დან. მიმდინარე ანგარიშის მომსახურება თვეში 1 ₾ ღირს.', link: { href: product.contract, label: 'ხელშეკრულების პირობები' } },
    cash ? { q: 'ავტომობილი ჩემთან რჩება?', a: 'დიახ. ავტომობილი რჩება შენს სახელზე და შენს სარგებლობაში. ის სესხის უზრუნველყოფაა.' }
      : { q: 'შემიძლია კერძო პირისგან შეძენა?', a: 'დიახ. მეორადი ავტომობილის შეძენა შესაძლებელია როგორც ავტოსალონიდან, ისე კერძო პირისგან.' },
    cash ? { q: 'რომელი დოკუმენტები მჭირდება?', a: 'განაცხადისთვის მოამზადე პირადობის მოწმობა და ავტომობილის ტექპასპორტი.' }
      : { q: 'ელექტრო ავტომობილსაც ეხება?', a: 'დიახ. კრედოს ავტო სესხით ელექტრო ავტომობილის შეძენაც შეგიძლია. პარტნიორ ავტოსალონებში მოქმედი შეთავაზებების პირობები ცალკე გადაამოწმე.' },
    { q: 'როგორ შევავსო განაცხადი?', a: 'შეგიძლია განაცხადი შეავსო ონლაინ, Mycredo-ში ან მიმართო კრედოს სერვისცენტრს.', link: { href: 'tel:*4242', label: 'დაგვირეკე *4242-ზე' } },
  ];
};

function Questions({ product }) {
  const [open, setOpen] = useState([]), id = useId();
  const toggle = i => setOpen(o => (o.includes(i) ? o.filter(x => x !== i) : [...o, i]));
  return <div className={p.faq}>{questionsOf(product).map((x, i) => <div key={i} data-open={open.includes(i) || undefined}>
    <h3><button type="button" aria-expanded={open.includes(i)} aria-controls={`${id}-${i}`} onClick={() => toggle(i)}><span>{x.q}</span><i aria-hidden="true" /></button></h3>
    <div id={`${id}-${i}`} className={p.fold}><div><p>{x.a}</p>{x.link && <MoreLink plain href={x.link.href}>{x.link.label}</MoreLink>}</div></div>
  </div>)}</div>;
}

const CARS = products.filter(x => x.id !== 'cash');

export default function AutoLoanNew({ product, onType }) {
  const car = product.id === 'used' ? 'used' : 'new';
  return <main id="auto-main" className={l.main}>
    <div className={l.opening}>
      <div className={l.top}><div className={`${l.words} ${a.words}`}>
        <h1>ავტო სესხი</h1>
        <p className={l.lede}>{product.description}</p>
        <div className={a.tabs}><SectionTabs id="auto" label="ავტო სესხის მიზანი" tabs={TABS} value={product.id} onChange={onType} /></div>
        <Apply product={product} className={l.heroButton} />
      </div></div>
      <div className={`${l.wide} ${a.stage}`}>{CARS.map(x => <img key={x.id} src={x.image} width="1400" height="933" alt={x.id === car ? x.alt : ''} aria-hidden={x.id !== car} data-on={x.id === car || undefined} fetchPriority={x.id === 'new' ? 'high' : 'auto'} />)}</div>
    </div>
    <section className={l.terms} id="auto-terms-panel" role="tabpanel" aria-labelledby={`auto-${product.id}`}><Cells as="dl" n={4} className={p.terms}>{termsOf(product).map(t => <div key={t.label} className={p.term}>
      <dt>{t.label}</dt><dd className={p.big}>{t.value}{t.after && <small>{t.after}</small>}</dd>{t.note && <dd className={p.note}>{t.note}</dd>}<Marks />
    </div>)}</Cells></section>
    <Section title="გამოთვალე შენატანი"><Calculator product={product} /></Section>
    <Section title="შენი შემდეგი ნაბიჯი"><Cells as="ol" n={3} className={a.steps}>{product.steps.map(([name, text], i) => <li key={i} className={p.words}><i aria-hidden="true">{i + 1}</i><h3>{name}</h3><p>{text}</p></li>)}</Cells></Section>
    <Section title="პარტნიორი ავტოსალონები"><CardList className={a.partners}>{PARTNERS.map(x => <Card key={x.name} href={x.href} target="_blank" rel="noreferrer" title={x.name}
      picture={<span className={a.logo} data-square={x.square || undefined}><img src={`/assets/auto-loan/partners/${x.image}`} alt="" loading="lazy" /></span>} />)}</CardList></Section>
    <div className={l.questions}><Section title="კითხვები და პასუხები"><Questions product={product} /></Section></div>
  </main>;
}
