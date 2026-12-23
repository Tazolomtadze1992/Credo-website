// Everything the page says. Facts are from credobank.ge/products/digital-loan, checked 22 Dec 2026; the bank confirms them before
// launch. A rate never stands without its effective one.
import { PHOTOS as OURS } from '../../emigrants/range/range-data.mjs';

export const APPLY = 'https://credobank.co/47kLWKa';
export const VIDEO = 'https://www.youtube.com/watch?v=5LIZTFWuD0s';
const CONTRACT = 'https://s3.eu-central-1.amazonaws.com/cms-storage.noxtton.com/fe4048fb-c698-41c6-a275-44caeb8ee160.pdf';

export const title = 'სესხი ციფრულად';
export const lede = 'მიიღე 70 000 ₾-მდე 30 წუთში, ფილიალში მისვლის გარეშე.';
export const applyLabel = 'მოითხოვე სესხი';

export const LOAN = { rate: 10, effective: 17.6, min: 500, max: 70000, from: 4, to: 48 };

// Spaces inside amounts are no-break ones, and after the hyphen of SMS stands a word joiner, so neither splits over two lines.
// `value` big, `after` right behind it, `note` under it
export const terms = [
  { label: 'წლიური განაკვეთი', value: '10%', after: '-დან', note: 'ეფექტური 17,60%-⁠დან' },
  { label: 'თანხა', value: '70 000 ₾', after: '-მდე', note: '500 ₾-დან' },
  { label: 'ვადა', value: '48 თვე', after: '-მდე', note: '4 თვიდან' },
  { label: 'გაცემის საკომისიო', value: '2%', after: '-დან', note: 'მომსახურება 0,5 ₾-დან' },
];

// Any income counts. `short`: a few words on the photo. `example` and `amount`: one such income, only to show what is meant.
// `person`: where they stand in the photo, across and down, so a narrow or a low panel still shows them.
const unsplash = (id, at) => ({ src: w => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`, at });
export const incomeTitle = 'ნებისმიერი შემოსავლის წყარო';
export const incomes = [
  { name: 'თვითდასაქმებული', short: 'ტაქსი ან ხელობა', text: 'ტაქსის მძღოლი, ხელოსანი, სტილისტი, რეპეტიტორი ან მოვაჭრე.', example: 'ტაქსი', amount: '1 400 ₾', photo: unsplash('1704997983834-479d933b215c', '22% 50%'), person: ['18%', '46%'] },
  { name: 'ხელფასი', short: 'ბანკში ან ხელზე', text: 'ბანკში გერიცხება თუ ხელზე იღებ, მნიშვნელობა არ აქვს.', example: 'ხელზე აღებული', amount: '1 800 ₾', photo: unsplash('1597018990612-969bb248a215', '30% 60%'), person: ['6%', '24%'] },
  { name: 'ფულადი გზავნილები', short: 'კრედოდან ან სხვაგან', text: 'კრედოში ანაღდებ თუ სხვაგან, ესეც შემოსავალია.', example: 'იტალიიდან', amount: '500 €', photo: unsplash('1758874960091-3902ffed7305', '76% 50%'), person: ['46%', '18%'] },
  { name: 'აგრო და ბიზნესი', short: 'მეურნეობა ან მაღაზია', text: 'შემოსავალი შენი მეურნეობიდან ან საქმიდან.', example: 'მოსავალი', amount: '3 000 ₾', photo: unsplash('1605000797499-95a51c5269ae', '58% 50%'), person: ['64%', '16%'] },
];
export const words = ['ხელფასი', 'ტაქსი', 'სალონი', 'გზავნილი', 'გაკვეთილი', 'ვენახი', 'ხელობა', 'მაღაზია'];
export const counts = 'ითვლება';
export const heroPhoto = OURS.phone;

export const stepsTitle = 'როგორ მოითხოვო';
// Without Mycredo's download: the loan can be asked for without the app (Tazo, 23 Dec 2026)
export const steps = [
  { icon: 'list', name: 'აირჩიე სესხი', text: 'პროდუქტებში იპოვე „სესხი ციფრულად“.' },
  { icon: 'form', name: 'შეავსე განაცხადი', text: 'მიუთითე თანხა და ვადა.' },
  { icon: 'answer', name: 'მიიღე პასუხი', text: 'გადაწყვეტილებას SMS-⁠ით გაიგებ.' },
  { icon: 'loan', name: 'მიიღე თანხა', text: 'ხელშეკრულებას ეთანხმები და თანხა მაშინვე გერიცხება.' },
];

// Where the page shows only the names of `incomes`, their texts are answered here
export const incomeFaq = { q: 'რა შემოსავალი ითვლება?', a: 'ხელფასი, თუნდაც ხელზე აღებული, ფულადი გზავნილები, სადაც არ უნდა ანაღდებდე, და შემოსავალი მეურნეობიდან ან ბიზნესიდან. თვითდასაქმებულებისთვისაც იგივეა: ტაქსის მძღოლი, ხელოსანი, სტილისტი, რეპეტიტორი თუ მოვაჭრე.' };

export const faqTitle = 'ხშირი კითხვები';
export const faq = [
  { q: 'რამდენ ხანში დამტკიცდება სესხი?', a: 'ხშირ შემთხვევაში 30 წუთიდან 1 საათამდე, შაბათ-კვირასაც. პასუხს SMS-⁠ით მიიღებ.' },
  { q: 'რა საკომისიო აქვს?', a: 'გაცემის საკომისიო 2%-დანაა, მომსახურების 0,5 ₾-დან. მიმდინარე ანგარიშის მომსახურება თვეში 1 ₾ ღირს.' },
  { q: 'თუ არ დამტკიცდა, როდის ვცადო ხელახლა?', a: '30 დღის შემდეგ.' },
  { q: 'სად ვნახო ხელშეკრულება?', a: 'წაიკითხე, სანამ განაცხადს შეავსებ.', link: { href: CONTRACT, label: 'გახსენი PDF' } },
];
