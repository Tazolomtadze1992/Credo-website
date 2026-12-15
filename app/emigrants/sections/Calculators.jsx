'use client';

// Loan and deposit calculator (spec #8): the /expats calculator, in Georgian, with the emigrant loans, in a dialog.
// A loan or deposit card opens it on its tab, filled in, with `emigrants:loan` / `emigrants:deposit` window events
// (calc-events.js). The currency calculator is up in the rates section.
import { useEffect, useRef } from 'react';
import { RateIcon } from '../rates/RateCalculator';
import r from '../rates/rates.module.css';
import Calculators from '../../expats/sections/Calculators';
import { DEPOSITS_URL, LOAN_FORM_URL, calcDepositRates, calcLoans } from '../emigrants-data.mjs';

const KA = {
  tabs: { loan: 'სესხი', deposit: 'ანაბარი', exchange: 'გადაცვლა' }, tablist: 'კალკულატორი',
  loanType: 'სესხის ტიპი', custom: 'სხვა', loanAmount: 'სესხის თანხა', term: 'ვადა',
  years: n => `${n} წელი`, months: n => `${n} თვე`,
  rate: 'წლიური საპროცენტო განაკვეთი', loanRateHint: 'ჩაწერე შემოთავაზებული განაკვეთი და შეადარე.',
  monthly: 'ყოველთვიური შენატანი', principal: 'სესხის თანხა', interest: 'სულ პროცენტი', repay: 'სულ დასაფარი',
  applyLoan: 'შეავსე განაცხადი', loanNote: 'საორიენტაციო გაანგარიშება. განაკვეთი პროდუქტსა და შენს პროფილზეა დამოკიდებული.',
  currency: 'ვალუტა', depositAmount: 'ანაბრის თანხა', depositRateHint: 'მითითებულია სამაგალითო განაკვეთი — შეცვალე და შეადარე.',
  earn: 'სარგებელი', deposit: 'ანაბარი', perMonth: 'საშუალოდ თვეში', atEnd: 'ვადის ბოლოს',
  openDeposit: 'გახსენი ანაბარი', depositNote: 'საორიენტაციო განაკვეთები, დაბეგვრამდე. რეალური განაკვეთი ანაბრის ტიპზეა დამოკიდებული.',
  locale: 'ka',
};
const DATA = { loans: calcLoans, depositRates: calcDepositRates, loanUrl: LOAN_FORM_URL, depositUrl: DEPOSITS_URL, events: 'emigrants' };

const TABS = ['loan', 'deposit'];

export default function CalculatorDialog() {
  const dialog = useRef(null);
  useEffect(() => {
    const open = () => {
      if (dialog.current.open) return;
      document.documentElement.style.overflow = 'hidden';
      dialog.current.showModal();
    };
    TABS.forEach(t => window.addEventListener(`emigrants:${t}`, open));
    return () => TABS.forEach(t => window.removeEventListener(`emigrants:${t}`, open));
  }, []);
  const close = () => dialog.current.close();
  return <dialog ref={dialog} className={r.dialog} data-wide aria-labelledby="calc-title"
    onClick={e => { if (e.target === e.currentTarget) close(); }}
    onClose={() => { document.documentElement.style.overflow = ''; }}>
    <div className={r.dialogInner}>
      <div className={r.dialogHead}>
        <h2 id="calc-title">კალკულატორი</h2>
        <button type="button" className={r.dialogClose} onClick={close} aria-label="დახურვა"><RateIcon kind="close" /></button>
      </div>
      <Calculators copy={KA} data={DATA} tabs={TABS} bare />
    </div>
  </dialog>;
}
