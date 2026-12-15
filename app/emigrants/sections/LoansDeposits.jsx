'use client';

// Loans and deposits (spec #6, #7; the bank's review). Two designs to choose from, switched by the dock or by address:
// ?loans=photo and ?loans=bento. When one is picked, remove the dock and the other design's files.
import LoansBento from './LoansBento';
import LoansPhoto from './LoansPhoto';
import SectionVariants from './variant-dock';

const VARIANTS = [
  { id: 'photo', letter: '1', label: 'ფოტო', Component: LoansPhoto },
  { id: 'bento', letter: '2', label: 'ბენტო', Component: LoansBento },
];

export default function LoansDeposits({ initial }) {
  return <SectionVariants name="loans" label="სესხები" variants={VARIANTS} initial={initial} fallback="photo" />;
}
