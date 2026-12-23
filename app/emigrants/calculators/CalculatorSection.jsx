'use client';

// Section 5, only in Variant 3 (22 Dec 2026). Of the eight calculators we had made he kept two, the homepage's (4) and the second
// website design's (7). Both stand here as they were, and polished (polished/Calculator.jsx); switched in DialKit. Once one is picked, the others go away.
import SectionHeading from '../../../components/SectionHeading';
import { useCalculatorLook } from '../grid/lines';
import Homepage from './Homepage';
import { Big, EMIGRANT_TABS, Fine } from './polished/Calculator';
import SecondDesign from './SecondDesign';
import s from './calculators.module.css';

const OLD = { home: () => <div className={s.home}><Homepage /></div>, second: SecondDesign }; // with their own headings
const POLISHED = { fine: Fine, big: Big };

export default function CalculatorSection({ className }) {
  const look = useCalculatorLook(), Old = OLD[look], Polished = POLISHED[look] ?? Big;
  if (!look) return null;
  return <section className={className} id="calculators" aria-labelledby={Old ? undefined : 'calculators-heading'} aria-label={Old ? 'კალკულატორი' : undefined}>
    {Old ? <Old key={look} /> : <><SectionHeading id="calculators-heading" title="გამოთვალე მარტივად" /><Polished key={look} tabs={EMIGRANT_TABS} /></>}
  </section>;
}
