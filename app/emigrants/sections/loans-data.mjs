// Loans and deposits for emigrants. Everything here is from the product pages on credobank.ge, checked 2026-12-16; the bank
// confirms it before launch. Two rules: a loan's rate is never shown without its effective rate, and only lasting rates go
// here. The mortgage also has a promo (7,5%, effective 9,73%, in dollars, until 31 December): that is an offer, not a term.
//
// `title`, `main` ([label, number, what follows it]), `second`, `facts`, `apply`: the cells of LoansDeposits.jsx. `name` is the short name, for the window
// and the photo design. `line` and `short` say the same in fewer lines, for the simpler cells under review (?cards=). `calc` fills in the calculator window: a loan's id in calcLoans, or a deposit's yearly rates by
// currency and length (opened in Mycredo, interest paid at the end of the term).
//
// `photo`: only for the photo design (LoansPhoto.jsx). Stand-ins from Unsplash, each what the money is for, back home.
// `at` keeps the subject in the crop.
const page = slug => `https://credobank.ge/products/${slug}`;
const MYCREDO = 'https://mycredo.ge/landing/main/auth'; // the bank's own "open a deposit" button goes here
const CONSUMER_FORM = 'https://forms.office.com/pages/responsepage.aspx?id=0k3z-a9nG06jLZi1FdX0MW9cvRhj8Q9LjVVIK8unYxBUN0pNN0pSSThMMVJTRVlOQUFNWE9BMUExTiQlQCN0PWcu&route=shorturl';

export const products = [
  // In dollars, up to 10 years; in lari it is 14,15% (16,72%) and up to 15. Old houses with carved balconies, Tbilisi
  { id: 'mortgage', kind: 'loan', name: 'იპოთეკური სესხი', title: 'იპოთეკური სესხი', calc: 'mortgage', href: page('mortgage-loan-emigrants'), apply: 'https://lending.credo.ge/loans/mortgage',
    main: ['წლიური, დოლარში', '8,5%', '-დან'], second: 'ეფექტური 10,76%-დან', line: 'წლიური, დოლარში · ეფექტური 10,76%-დან', short: ['10 000–500 000 ₾, 10 წლამდე', 'სრულიად დისტანციურად'],
    facts: ['10 000–500 000 ₾', '10 წლამდე', 'სრულიად დისტანციურად'],
    photo: '1679663946918-29dbe810caf8', at: '60% 50%' },
  // Grapes in Kakheti: leave it for a year, then harvest
  { id: 'term', kind: 'deposit', name: 'ვადიანი ანაბარი', title: 'ვადიანი ანაბარი', rate: '10,6%-მდე', href: page('term-deposit-pro'), apply: MYCREDO,
    main: ['წლიური, ლარში', '10,6%', '-მდე'], second: 'დოლარში 2,9%-მდე, ევროში 1,65%-მდე', line: 'წლიური, ლარში · $ 2,9%-მდე · € 1,65%-მდე', short: ['3–24 თვე, 100 ₾-დან', 'სარგებელი ყოველთვე ან ვადის ბოლოს'],
    facts: ['3–24 თვე', 'სარგებელი ყოველთვე ან ვადის ბოლოს', 'გახსენი 100 ₾-დან'],
    calc: { GEL: { 3: 9.35, 6: 9.7, 12: 10.05, 24: 10.6 }, USD: { 3: 2.1, 6: 2.5, 12: 2.9, 24: 2.8 }, EUR: { 6: 1.5, 12: 1.65, 24: 1.1 } },
    photo: '1598897893004-df11da13128a', at: '50% 44%' },
  // A child who grows with the deposit
  { id: 'growing', kind: 'deposit', name: 'ზრდადი ანაბარი', title: 'ზრდადი ანაბარი', rate: '10,55%-მდე', href: page('growing-deposit'), apply: MYCREDO,
    main: ['წლიური, ლარში', '10,55%', '-მდე'], second: 'დოლარში 2,85%-მდე, ევროში 1,6%-მდე', line: 'წლიური, ლარში · $ 2,85%-მდე · € 1,6%-მდე', short: ['3–24 თვე, სარგებელი ვადის ბოლოს', 'შეავსე, როცა გინდა'],
    facts: ['3–24 თვე', 'სარგებელი ვადის ბოლოს', 'შეავსე, როცა გინდა'],
    calc: { GEL: { 3: 9.3, 6: 9.65, 12: 10, 24: 10.55 }, USD: { 3: 2.05, 6: 2.45, 12: 2.85, 24: 2.75 }, EUR: { 6: 1.45, 12: 1.6, 24: 1.05 } },
    photo: '1508767279710-1445ad3b14d6', at: '58% 60%' },
  // Its longest term is not on the bank's page. A baker with his own oven
  { id: 'credit', kind: 'loan', name: 'საკრედიტო ისტორია', title: 'სესხი საკრედიტო ისტორიის გასაუმჯობესებლად', calc: 'credit', href: page('loan-to-improve-your-credit-history?filter=emigrants'), apply: 'https://lending.credo.ge/loans/lsci-a?state=main-form',
    main: ['წლიური', '17%', '-დან'], second: 'ეფექტური 30,52%-დან', line: 'წლიური · ეფექტური 30,52%-დან', short: ['500–40 000 ₾', 'ნებისმიერი სტაბილური შემოსავლით'],
    facts: ['500–40 000 ₾', 'ნებისმიერი სტაბილური შემოსავლით'],
    photo: '1560427183-4efd29c38997', at: '62% 50%' },
  // Over 10 000 ₾ and 4 years it is secured by property. A long table in the garden
  { id: 'consumer', kind: 'loan', name: 'სამომხმარებლო სესხი', title: 'სამომხმარებლო სესხი', calc: 'consumer', href: page('consumer-loan-for-emigrants'), apply: CONSUMER_FORM,
    main: ['წლიური', '10,9%', '-დან'], second: 'ეფექტური 18,9%-დან', line: 'წლიური · ეფექტური 18,9%-დან', short: ['500–150 000 ₾, 10 წლამდე', 'ხელფასის ან გზავნილების საფუძველზე'],
    facts: ['500–150 000 ₾', '10 წლამდე', 'ხელფასის ან გზავნილების საფუძველზე'],
    photo: '1782038523014-831222a83f32', at: '48% 60%' },
  // No term: money goes in and out at any time. Interest here is on the month's lowest balance
  { id: 'saving', kind: 'deposit', name: 'მოთხოვნამდე ანაბარი', title: 'მოთხოვნამდე ანაბარი', href: page('saving-deposit'), apply: MYCREDO, flexible: true,
    main: ['წლიური, ლარში', '7,5%', ''], second: 'დოლარში 0,5%, ევროში 0,1%', line: 'წლიური, ლარში · $ 0,5% · € 0,1%', short: ['უვადო, სარგებელი ყოველთვე', 'შეიტანე და გაიტანე, როცა გინდა'],
    facts: ['უვადო', 'სარგებელი ყოველთვე', 'შეიტანე და გაიტანე, როცა გინდა'],
    calc: { GEL: { 3: 7.5, 6: 7.5, 12: 7.5, 24: 7.5 }, USD: { 3: .5, 6: .5, 12: .5, 24: .5 }, EUR: { 3: .1, 6: .1, 12: .1, 24: .1 } } },
];

// 10 600,5: a space between thousands, a comma before decimals. Same on the server and in the browser.
export const ka = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: 2 }).replace(/[,.]/g, ch => ch === ',' ? ' ' : ',');
