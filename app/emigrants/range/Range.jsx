'use client';

// Loans, deposits and the other products as one section, only in Variant 3 (22 Dec 2026), in six looks switched in DialKit (Section 4): "Rows that open"
// (Open.jsx), the polished bento (polished/Bentos.jsx), and two live cards over closed rows in four takes (polished/Live.jsx and LiveMore.jsx). The other looks were removed on 23 Dec 2026. Once one is picked, the others' files go away.
import MoreLink from '../../../components/MoreLink';
import SectionHeading from '../../../components/SectionHeading';
import { ALL_SERVICES_URL } from '../emigrants-data.mjs';
import { useRangeLook } from '../grid/lines';
import CalculatorWindow from '../sections/Calculators';
import Open from './Open';
import Calm from './polished/Bentos';
import Live from './polished/Live';
import { DownAndUp, InTheApp, MonthByMonth } from './polished/LiveMore';

const LOOKS = { open: Open, calm: Calm, live: Live, months: MonthByMonth, downUp: DownAndUp, app: InTheApp };
const TITLE = 'პროდუქტები და სერვისები';

// Stands where the loans stood; the children are the old loans section
export default function Range({ className, children }) {
  const look = useRangeLook(), Look = LOOKS[look] ?? InTheApp;
  if (!look) return children;
  return <section className={className} id="products" aria-labelledby="products-heading">
    <SectionHeading id="products-heading" title={TITLE}><MoreLink href={ALL_SERVICES_URL}>ყველა სერვისი</MoreLink></SectionHeading>
    <Look key={look} />
    <CalculatorWindow />
  </section>;
}

// The old products section, gone while one of the looks is on
export function WithoutRange({ children }) { return useRangeLook() ? null : children; }
