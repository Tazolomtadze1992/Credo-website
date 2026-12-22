'use client';

// Loans, deposits and the other products as one section, only in Variant 3 (22 Dec 2026). He picked two, 4 "Rows that open" (Open.jsx)
// and 5 "Expats bento" (Bentos.jsx); polished/ holds five polished versions of them, switched in DialKit (Section 4). 'now' keeps the two old sections. Once one is picked, the other files here go away.
import MoreLink from '../../../components/MoreLink';
import SectionHeading from '../../../components/SectionHeading';
import { ALL_SERVICES_URL } from '../emigrants-data.mjs';
import { useRangeLook } from '../grid/lines';
import CalculatorWindow from '../sections/Calculators';
import { Expats } from './Bentos';
import Open from './Open';
import { AllRates, Both, Calm } from './polished/Bentos';
import { Follow, Rows } from './polished/Groups';

const LOOKS = { open: Open, expats: Expats, rows: Rows, follow: Follow, calm: Calm, rates: AllRates, both: Both };
const TITLE = 'პროდუქტები და სერვისები';

// Stands where the loans stood; the children are the old loans section
export default function Range({ className, children }) {
  const look = useRangeLook(), Look = LOOKS[look] ?? Expats; // a look saved in DialKit that is gone by now opens the default
  if (!look) return children;
  return <section className={className} id="products" aria-labelledby="products-heading">
    <SectionHeading id="products-heading" title={TITLE}><MoreLink href={ALL_SERVICES_URL}>ყველა სერვისი</MoreLink></SectionHeading>
    <Look key={look} />
    <CalculatorWindow />
  </section>;
}

// The old products section, gone while one of the looks is on
export function WithoutRange({ children }) { return useRangeLook() ? null : children; }
