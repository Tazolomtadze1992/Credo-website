'use client';

// Review only: the DialKit panel of this page. Once picked, remove this file.
import { DialRoot, useDialKit } from 'dialkit';
import 'dialkit/styles.css';
import '../../promotions/promo-dial.css';
import { useEffect, useState } from 'react';
import DialTips from '../../../components/DialTips';
import ColumnsView from '../../emigrants/grid/ColumnsView';
import SpacingView from '../../emigrants/grid/SpacingView';
import { TIPS as OFFER_TIPS } from '../../promotions/promo-dial-tips.mjs';
import { DESIGNS, INCOMES, LAYOUTS } from './looks.mjs';

const TIPS = {
  ...OFFER_TIPS,
  'Loan page': OFFER_TIPS['Offers page'],
  Design: 'გვერდის მთელი სახე. Variant 3: მომრგვალებული, ხაზების გარეშე, როგორც ემიგრანტების გვერდზე. Swiss grid: იგივე შინაარსი ბადეში, ხაზებითა და პლიუსებით.',
  Layout: 'გვერდის აწყობა. 1 Calculator: კალკულატორი ყოველთვის გვერდით დგას. 2 Photo: დიდი ფოტო, პირობები და შემოსავლები, კალკულატორი მათ ქვემოთ.',
  Income: 'სექცია „ნებისმიერი შემოსავლის წყარო“, მუშაობს 2 Photo-ში. 1 Photos: ოთხი ფოტო. 2 Big words: დიდი სიტყვები, რომლებიც იცვლება. 3 Lines: ოთხი შემოსავალი ერთ ხაზზე მიდის კრედომდე. 4 Open one: ფოტოები, რომლებიც რიგრიგობით იხსნება. 5 Photo and list: ფოტო და სია თანხებით.',
};

export default function LoanDial({ design, setDesign, layout, setLayout, income, setIncome }) {
  const [first] = useState({ design, layout, income });
  const picked = useDialKit('Loan page', {
    design: { type: 'select', options: DESIGNS, default: first.design },
    layout: { type: 'select', options: LAYOUTS, default: first.layout },
    income: { type: 'select', options: INCOMES, default: first.income },
  }, { id: 'digital-loan' });
  useEffect(() => setDesign(picked.design), [picked.design, setDesign]);
  useEffect(() => setLayout(picked.layout), [picked.layout, setLayout]);
  useEffect(() => setIncome(picked.income), [picked.income, setIncome]);
  return <>
    <DialRoot position="bottom-left" theme="light" defaultOpen={window.innerWidth > 700} productionEnabled />
    <ColumnsView />
    <SpacingView />
    <DialTips tips={TIPS} />
  </>;
}
