'use client';

// Review only: the DialKit panel of this page. Once picked, remove this file.
import { DialRoot, useDialKit } from 'dialkit';
import 'dialkit/styles.css';
import '../../promotions/promo-dial.css';
import './loan-dial.css';
import { useEffect, useState } from 'react';
import DialTips from '../../../components/DialTips';
import ColumnsView from '../../emigrants/grid/ColumnsView';
import SpacingView from '../../emigrants/grid/SpacingView';
import { TIPS as OFFER_TIPS } from '../../promotions/promo-dial-tips.mjs';
import { BARS, DESIGNS, LAYOUTS, PURPOSES } from './looks.mjs';

const TIPS = {
  ...OFFER_TIPS,
  'Loan page': OFFER_TIPS['Offers page'],
  Design: 'გვერდის მთელი სახე. Variant 3: მომრგვალებული, ხაზების გარეშე, როგორც ემიგრანტების გვერდზე. Swiss grid: იგივე შინაარსი ბადეში, ხაზებითა და პლიუსებით.',
  Layout: 'გვერდის აწყობა. 1 Calculator: კალკულატორი ყოველთვის გვერდით დგას. 2 Photo: დიდი ფოტო და პირობები, კალკულატორი ქვემოთ. 3 Bottom bar: იგივე გვერდი, ოღონდ ჩამოსქროლვისას ღილაკი ქვემოთ ჩნდება და იქ რჩება.',
  Purpose: 'სექცია „რისთვის გჭირდება“, მუშაობს 2 Photo-სა და 3 Bottom bar-ში. Names: ფოტო და სახელები გვერდით. Photo picker: პატარა ფოტოებით ირჩევ, დანარჩენები კი უკან რიგში დგას.',
  'Bottom Bar': 'ქვედა ზოლი, მუშაობს მხოლოდ 3 Bottom bar-ში. Button only: სახელი და ღილაკი. With controls: თანხა და ვადა იქვე იცვლება და თვიური გადასახადიც ჩანს, ამიტომ გვერდზე ცალკე კალკულატორი აღარ არის.',
};

export default function LoanDial({ design, setDesign, layout, setLayout, bar, setBar, purpose, setPurpose }) {
  const [first] = useState({ design, layout, bar, purpose });
  const picked = useDialKit('Loan page', {
    design: { type: 'select', options: DESIGNS, default: first.design },
    layout: { type: 'select', options: LAYOUTS, default: first.layout },
    purpose: { type: 'select', options: PURPOSES, default: first.purpose },
    bottomBar: { type: 'select', options: BARS, default: first.bar },
  }, { id: 'digital-loan' });
  useEffect(() => setDesign(picked.design), [picked.design, setDesign]);
  useEffect(() => setLayout(picked.layout), [picked.layout, setLayout]);
  useEffect(() => setPurpose(picked.purpose), [picked.purpose, setPurpose]);
  useEffect(() => setBar(picked.bottomBar), [picked.bottomBar, setBar]);
  return <>
    <DialRoot position="bottom-left" theme="light" defaultOpen={window.innerWidth > 700} productionEnabled />
    <ColumnsView />
    <SpacingView />
    <DialTips tips={TIPS} />
  </>;
}
