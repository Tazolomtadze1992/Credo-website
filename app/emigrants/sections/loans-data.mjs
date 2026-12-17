// Loans and deposits for emigrants. Everything here is from the product pages on credobank.ge, checked 2026-12-16; the bank
// confirms it before launch. Two rules: a loan's rate is never shown without its effective rate, and only lasting rates go
// here. The mortgage also has a promo (7,5%, effective 9,73%, in dollars, until 31 December): that is an offer, not a term.
//
// `title`, `main` ([label, number, what follows it]), `second`, `facts`: the cells of LoansDeposits.jsx. `name` is the short name, for the
// calculator window. `calc` fills it in: a loan's id in calcLoans, or a deposit's yearly rates by currency and length (opened in Mycredo,
// interest paid at the end of the term).
const page = slug => `https://credobank.ge/products/${slug}`;
const MYCREDO = 'https://mycredo.ge/landing/main/auth'; // the bank's own "open a deposit" button goes here
const CONSUMER_FORM = 'https://forms.office.com/pages/responsepage.aspx?id=0k3z-a9nG06jLZi1FdX0MW9cvRhj8Q9LjVVIK8unYxBUN0pNN0pSSThMMVJTRVlOQUFNWE9BMUExTiQlQCN0PWcu&route=shorturl';

export const products = [
  // In dollars, up to 10 years; in lari it is 14,15% (16,72%) and up to 15. The bank gives the amount in lari for every currency.
  { id: 'mortgage', kind: 'loan', name: 'იპოთეკური სესხი', title: 'იპოთეკური სესხი', calc: 'mortgage', href: page('mortgage-loan-emigrants'), apply: 'https://lending.credo.ge/loans/mortgage',
    main: ['წლიური, დოლარში', '8,5%', '-დან'], second: 'ეფექტური 10,76%-დან',
    facts: ['10 000–500 000 ₾-ის ექვივალენტი', '10 წლამდე', 'სრულიად დისტანციურად'] },
  { id: 'term', kind: 'deposit', name: 'ვადიანი ანაბარი', title: 'ვადიანი ანაბარი', href: page('term-deposit-pro'), apply: MYCREDO,
    main: ['წლიური, ლარში', '10,6%', '-მდე'], second: 'დოლარში 2,9%-მდე, ევროში 1,65%-მდე',
    facts: ['3–24 თვე', 'სარგებელი ყოველთვე ან ვადის ბოლოს', 'გახსენი 100 ₾-დან'],
    calc: { GEL: { 3: 9.35, 6: 9.7, 12: 10.05, 24: 10.6 }, USD: { 3: 2.1, 6: 2.5, 12: 2.9, 24: 2.8 }, EUR: { 6: 1.5, 12: 1.65, 24: 1.1 } } },
  { id: 'growing', kind: 'deposit', name: 'ზრდადი ანაბარი', title: 'ზრდადი ანაბარი', href: page('growing-deposit'), apply: MYCREDO,
    main: ['წლიური, ლარში', '10,55%', '-მდე'], second: 'დოლარში 2,85%-მდე, ევროში 1,6%-მდე',
    facts: ['3–24 თვე', 'სარგებელი ვადის ბოლოს', 'შეავსე, როცა გინდა'],
    calc: { GEL: { 3: 9.3, 6: 9.65, 12: 10, 24: 10.55 }, USD: { 3: 2.05, 6: 2.45, 12: 2.85, 24: 2.75 }, EUR: { 6: 1.45, 12: 1.6, 24: 1.05 } } },
  { id: 'credit', kind: 'loan', name: 'საკრედიტო ისტორია', title: 'სესხი საკრედიტო ისტორიის გასაუმჯობესებლად', calc: 'credit', href: page('loan-to-improve-your-credit-history?filter=emigrants'), apply: 'https://lending.credo.ge/loans/lsci-a?state=main-form',
    main: ['წლიური, ლარში', '17%', '-დან'], second: 'ეფექტური 30,15%-დან',
    facts: ['500–40 000 ₾', '5 წლამდე', 'ნებისმიერი სტაბილური შემოსავლით'] },
  // Over 10 000 ₾ and 4 years it is secured by property
  { id: 'consumer', kind: 'loan', name: 'სამომხმარებლო სესხი', title: 'სამომხმარებლო სესხი', calc: 'consumer', href: page('consumer-loan-for-emigrants'), apply: CONSUMER_FORM,
    main: ['წლიური, ლარში', '10,9%', '-დან'], second: 'ეფექტური 18,9%-დან',
    facts: ['500–150 000 ₾', '10 წლამდე', 'ხელფასის ან გზავნილების საფუძველზე'] },
  // No term: money goes in and out at any time. Interest here is on the month's lowest balance
  { id: 'saving', kind: 'deposit', name: 'მოთხოვნამდე ანაბარი', title: 'მოთხოვნამდე ანაბარი', href: page('saving-deposit'), apply: MYCREDO, flexible: true,
    main: ['წლიური, ლარში', '7,5%', ''], second: 'დოლარში 0,5%, ევროში 0,1%',
    facts: ['უვადო', 'სარგებელი ყოველთვე', 'შეიტანე და გაიტანე, როცა გინდა'],
    calc: { GEL: { 3: 7.5, 6: 7.5, 12: 7.5, 24: 7.5 }, USD: { 3: .5, 6: .5, 12: .5, 24: .5 }, EUR: { 3: .1, 6: .1, 12: .1, 24: .1 } } },
];

// 10 600,5: a space between thousands, a comma before decimals. Same on the server and in the browser.
export const ka = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: 2 }).replace(/[,.]/g, ch => ch === ',' ? ' ' : ',');
