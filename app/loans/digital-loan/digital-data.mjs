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
  { label: 'წლიური განაკვეთი', value: '10%', after: '-დან', note: 'ეფექტური 17,60%-დან' },
  { label: 'თანხა', value: '70 000 ₾', after: '-მდე', note: '500 ₾-დან' },
  { label: 'ვადა', value: '48 თვე', after: '-მდე', note: '4 თვიდან' },
  { label: 'გაცემის საკომისიო', value: '2%', after: '-დან', note: 'მომსახურება 0,5 ₾-დან' },
];

export const whoTitle = 'ნებისმიერი შემოსავლით';
export const who = [
  { name: 'თვითდასაქმებული', text: 'ტაქსის მძღოლი, ხელოსანი, სტილისტი, რეპეტიტორი ან მოვაჭრე.' },
  { name: 'ხელფასი', text: 'ბანკში გერიცხება თუ ხელზე იღებ, მნიშვნელობა არ აქვს.' },
  { name: 'ფულადი გზავნილები', text: 'კრედოში ანაღდებ თუ სხვაგან, ესეც შემოსავალია.' },
  { name: 'აგრო და ბიზნესი', text: 'შემოსავალი შენი მეურნეობიდან ან საქმიდან.' },
];

export const purposeTitle = 'რისთვის გჭირდება';
export const purposes = [
  { name: 'პირადი გეგმები', text: 'მოგზაურობა, სწავლა და სხვა პირადი მიზნები.', photo: OURS.sea },
  { name: 'შენი ბიზნესი', text: 'ინვენტარი, მარაგები და საქმის გაზრდა.', photo: OURS.baker },
  { name: 'რემონტი', text: 'სახლის ან ბინის განახლება.', photo: OURS.kitchen },
  { name: 'სხვა', text: 'მანქანის შეკეთება, მკურნალობა ან სხვა საოჯახო საქმე.', photo: OURS.child },
];
export const heroPhoto = OURS.phone;

export const stepsTitle = 'როგორ მოითხოვო';
export const steps = [
  { icon: 'download', name: 'გადმოწერე Mycredo', text: 'და დარეგისტრირდი, თუ ჯერ არ გაქვს.' },
  { icon: 'list', name: 'აირჩიე სესხი', text: 'პროდუქტებში იპოვე „სესხი ციფრულად“.' },
  { icon: 'form', name: 'შეავსე განაცხადი', text: 'მიუთითე თანხა და ვადა.' },
  { icon: 'answer', name: 'მიიღე პასუხი', text: 'გადაწყვეტილებას SMS-⁠ით გაიგებ.' },
  { icon: 'loan', name: 'მიიღე თანხა', text: 'ხელშეკრულებას აპში ეთანხმები და თანხა მაშინვე გერიცხება.' },
];

// Where the page shows only the names of `who`, their texts are answered here
export const whoFaq = { q: 'რა შემოსავალი ითვლება?', a: 'ხელფასი, თუნდაც ხელზე აღებული, ფულადი გზავნილები, სადაც არ უნდა ანაღდებდე, და შემოსავალი მეურნეობიდან ან ბიზნესიდან. თვითდასაქმებულებისთვისაც იგივეა: ტაქსის მძღოლი, ხელოსანი, სტილისტი, რეპეტიტორი თუ მოვაჭრე.' };

export const faqTitle = 'ხშირი კითხვები';
export const faq = [
  { q: 'რამდენ ხანში დამტკიცდება სესხი?', a: 'ხშირ შემთხვევაში 30 წუთიდან 1 საათამდე, შაბათ-კვირასაც. პასუხს SMS-⁠ით მიიღებ.' },
  { q: 'რა საკომისიო აქვს?', a: 'გაცემის საკომისიო 2%-დანაა, მომსახურების 0,5 ₾-დან. მიმდინარე ანგარიშის მომსახურება თვეში 1 ₾ ღირს.' },
  { q: 'თუ არ დამტკიცდა, როდის ვცადო ხელახლა?', a: '30 დღის შემდეგ.' },
  { q: 'სად ვნახო ხელშეკრულება?', a: 'წაიკითხე, სანამ განაცხადს შეავსებ.', link: { href: CONTRACT, label: 'გახსენი PDF' } },
];
