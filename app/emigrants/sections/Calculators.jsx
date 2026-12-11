'use client';

// Calculators (spec #8): the /expats calculator, in Georgian, with the emigrant loans. Loan and deposit cards open
// it on their tab with `emigrants:loan` / `emigrants:deposit` / `emigrants:tab` window events.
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

export default function EmigrantCalculators() {
  return <Calculators copy={KA} data={DATA} />;
}
