// Source: https://credobank.ge/emigrants, checked 2026-11-17.
// Product copy and destinations follow the live page; typos there are corrected.
export const SOURCE_URL = 'https://credobank.ge/emigrants';
export const VIDEO_BANKING_URL = 'https://videobanking.credo.ge/';
export const FACEBOOK_URL = 'https://www.facebook.com/CredoforEmigrants';
export const ALL_OFFERS = '/promotions?filter=emigrants';
export const RCHEULI_URL = 'https://credobank.ge/rcheuli/form';

const filtered = path => `https://credobank.ge/${path}?filter=emigrants`;

export const products = [
  { id: 'remittances', icon: 'remittance', title: 'გზავნილები', description: 'მიიღე და გაგზავნე თანხა კომფორტულად.', href: filtered('products/remittances') },
  { id: 'transfers', icon: 'transfer', title: 'გადარიცხვები', description: 'გადარიცხე თანხა 24/7 სხვა ბანკში, მხოლოდ ანგარიშის ნომრით.', href: filtered('products/transfers') },
  { id: 'deposits', icon: 'deposit', title: 'ანაბრები', description: 'გახსენი მაღალსარგებლიანი ანაბარი და დააგროვე უსაფრთხოდ.', href: filtered('products/deposits') },
  { id: 'cards', icon: 'card', title: 'ბარათები', description: 'მიიღე ციფრული ბარათი მომენტალურად და ისარგებლე უპირატესობებით.', href: filtered('products/cards') },
  { id: 'binoteka', icon: 'home', title: 'ბინოთეკა', description: 'შეიძინე უძრავი ქონება ემიგრანტებზე მორგებული პირობებით.', href: filtered('services/binoteka') },
  { id: 'loans', icon: 'loan', title: 'სესხები', description: 'მიიღე საჭირო თანხა შენზე მორგებული პირობებით.', href: filtered('products/loans') },
  { id: 'keepz', icon: 'qr', title: 'Keepz-ის QR ტერმინალი', description: 'მიიღე გადახდები ციფრულად, შენზე მორგებული პირობებით.', href: filtered('services/keepz-qr-terminal') },
  { id: 'services', icon: 'services', title: 'სერვისები', description: 'ისარგებლე შენზე მორგებული მომსახურებით.', href: filtered('services') },
];

export const topics = ['ანგარიშის გახსნა', 'პირადი ბანკირი', 'ბარათი', 'გზავნილი ან გადარიცხვა', 'ანაბარი', 'სესხი ან ბინოთეკა', 'Mycredo-ს აქტივაცია', 'სხვა'];

// Consultation form (spec #13): where the person lives sets the phone code and the time zone the form converts
// from. Offsets are winter time (December); "სხვა" lets them pick an offset.
export const countries = [
  { id: 'gr', name: 'საბერძნეთი', dial: '+30', utc: 2, city: 'ათენი' },
  { id: 'it', name: 'იტალია', dial: '+39', utc: 1, city: 'რომი' },
  { id: 'es', name: 'ესპანეთი', dial: '+34', utc: 1, city: 'მადრიდი' },
  { id: 'de', name: 'გერმანია', dial: '+49', utc: 1, city: 'ბერლინი' },
  { id: 'fr', name: 'საფრანგეთი', dial: '+33', utc: 1, city: 'პარიზი' },
  { id: 'gb', name: 'დიდი ბრიტანეთი', dial: '+44', utc: 0, city: 'ლონდონი' },
  { id: 'nl', name: 'ნიდერლანდები', dial: '+31', utc: 1, city: 'ამსტერდამი' },
  { id: 'tr', name: 'თურქეთი', dial: '+90', utc: 3, city: 'სტამბოლი' },
  { id: 'us', name: 'აშშ', dial: '+1', utc: -5, city: 'ნიუ-იორკი' },
  { id: 'il', name: 'ისრაელი', dial: '+972', utc: 2, city: 'თელ-ავივი' },
  { id: 'cy', name: 'კვიპროსი', dial: '+357', utc: 2, city: 'ნიქოზია' },
  { id: 'pl', name: 'პოლონეთი', dial: '+48', utc: 1, city: 'ვარშავა' },
  { id: 'other', name: 'სხვა', dial: '+', utc: null },
];
export const TBILISI_UTC = 4;

export const PHONE = '+995 32 2 42 42 42';
export const CARD_URL = 'https://credobank.ge/products/mastercard-debit-card-for-emigrants';
export const LOAN_FORM_URL = filtered('products/loans');
export const DEPOSITS_URL = filtered('products/deposits');

// Calculator (spec #8). Each loan counts with the bank's "from" rate (credobank.ge, checked 2026-12-15); the mortgage's
// best rate is in dollars. `terms`, in months, are the lengths offered as chips: stand-ins until the bank confirms them.
export const calcLoans = [
  { id: 'mortgage', label: 'იპოთეკური', rate: 7.5, months: 120, terms: [60, 120, 180, 240], amount: 60000, symbol: '$' },
  { id: 'consumer', label: 'სამომხმარებლო', rate: 10.9, months: 48, terms: [12, 24, 36, 48], amount: 10000 },
  { id: 'credit', label: 'საკრედიტო ისტორიისთვის', rate: 17, months: 24, terms: [6, 12, 18, 24], amount: 5000 },
];
export const calcDepositRates = { GEL: 10.05, USD: 2.9, EUR: 1.65 };

// Contact channels (spec #14). WhatsApp leads to the consultation form, where WhatsApp can be picked as the
// channel. Hours are stand-ins (the video-banking hours from /expats) until the emigrant team confirms them.
export const contacts = [
  { id: 'whatsapp', title: 'WhatsApp', hours: 'ორშ–პარ 10:00–17:30 · შაბ 10:15–12:15', href: '#booking', cta: 'დაჯავშნე' },
  { id: 'phone', title: 'საერთაშორისო ნომერი', value: PHONE, hours: '24/7', href: `tel:${PHONE.replace(/\s/g, '')}`, cta: 'დარეკე' },
  { id: 'video', title: 'ვიდეობანკინგი', hours: 'ორშ–პარ 10:00–17:30 · შაბ 10:15–12:15', href: VIDEO_BANKING_URL, cta: 'გახსენი', external: true },
  { id: 'facebook', title: 'Facebook', hours: 'პასუხი სამუშაო საათებში', href: FACEBOOK_URL, cta: 'მოგვწერე', external: true },
];

// ── Step 2 placeholders ─────────────────────────────────────────────────────────────────────────────────────────
// Every figure below is a stand-in, not Credo's real terms, until the emigrant product pages send theirs.
// The page says so under each section.

// Loans (spec #6). `id` matches calcLoans, so "გამოთვალე" opens that loan in the calculator.
export const loans = [
  { id: 'mortgage', icon: 'home', title: 'იპოთეკური სესხი', text: 'შეიძინე ან გაარემონტე ბინა საქართველოში, საზღვარგარეთიდან.', amount: ['20 000 ₾', '500 000 ₾'], term: 'ვადა 20 წლამდე', rate: '9%-დან', effective: '9,8%-დან', href: filtered('products/loans/mortgage') },
  { id: 'consumer', icon: 'loan', title: 'სამომხმარებლო სესხი', text: 'ნებისმიერი საჭიროებისთვის, საზღვარგარეთ მიღებული შემოსავლით.', amount: ['500 ₾', '50 000 ₾'], term: 'ვადა 4 წლამდე', rate: '18%-დან', effective: '19,6%-დან', href: filtered('products/loans/consumer') },
  { id: 'secured', icon: 'shield', title: 'სესხი უძრავი ქონების უზრუნველყოფით', text: 'საქართველოში არსებული ქონების გირაოთი, უფრო დაბალი განაკვეთით.', amount: ['5 000 ₾', '300 000 ₾'], term: 'ვადა 10 წლამდე', rate: '14%-დან', effective: '15,1%-დან', href: filtered('products/loans/secured') },
];

// Deposits (spec #7). `calc` is what "გამოთვალე სარგებელი" puts in the deposit calculator.
export const deposits = [
  { id: 'term', title: 'ვადიანი ანაბარი', currencies: ['GEL', 'USD', 'EUR'], term: '3–24 თვე', rate: '11%', rateNote: 'ლარში, 12 თვეზე', payout: 'სარგებელი ყოველთვიურად ან ვადის ბოლოს', min: '500 ₾ / $200 / €200', calc: { currency: 'GEL', months: 12, rate: 11 }, href: filtered('products/deposits/term') },
  { id: 'emigrant', title: 'ემიგრანტის ანაბარი', badge: 'აქცია', currencies: ['USD', 'EUR'], term: '12 თვე', rate: '3,5%', rateNote: 'დოლარში', payout: 'სარგებელი ვადის ბოლოს', min: '$500 / €500', calc: { currency: 'USD', months: 12, rate: 3.5 }, href: filtered('products/deposits/emigrant') },
  { id: 'savings', title: 'შემნახველი ანაბარი', currencies: ['GEL', 'USD', 'EUR'], term: 'უვადო', rate: '8%', rateNote: 'ლარში', payout: 'სარგებელი ყოველთვიურად · თანხა ნებისმიერ დროს', min: 'მინიმალური თანხა არ არის', calc: { currency: 'GEL', months: 12, rate: 8 }, href: filtered('products/deposits/savings') },
];

// Money transfers (spec #4). Two directions, one country list. Systems and fees per country are stand-ins.
// `top` marks the three shown first; the rest open with "ყველა ქვეყანა" (a guess until the bank sends its numbers).
export const TRANSFERS_URL = filtered('products/remittances');
export const transferTabs = [
  { id: 'send', label: 'გააგზავნე საქართველოში', short: 'გააგზავნე', receiveLabel: 'როგორ მიიღებენ', receive: ['Mycredo-ში, ანგარიშზე ან ბარათზე — წამებში', 'ნაღდად, ნებისმიერ ფილიალში'] },
  { id: 'receive', label: 'მიიღე საქართველოდან', short: 'მიიღე', receiveLabel: 'როგორ მიიღებ', receive: ['სისტემის აგენტთან, ნაღდად', 'ბანკის ანგარიშზე, თუ სისტემა ამას იძლევა'] },
];
const SYSTEMS_EU = ['Ria', 'MoneyGram', 'Western Union', 'Intel Express'];
export const transferCountries = [
  { id: 'gr', top: true, name: 'საბერძნეთი', currencies: ['EUR'], systems: SYSTEMS_EU, fee: { send: 'გამგზავნის ტარიფით; კრედოში მიღება უფასოა', receive: 'Mycredo-დან 1%, მინ. 5 ₾' } },
  { id: 'it', top: true, name: 'იტალია', currencies: ['EUR'], systems: SYSTEMS_EU, fee: { send: 'გამგზავნის ტარიფით; კრედოში მიღება უფასოა', receive: 'Mycredo-დან 1%, მინ. 5 ₾' } },
  { id: 'es', name: 'ესპანეთი', currencies: ['EUR'], systems: ['Ria', 'MoneyGram', 'Western Union'], fee: { send: 'გამგზავნის ტარიფით; კრედოში მიღება უფასოა', receive: 'Mycredo-დან 1%, მინ. 5 ₾' } },
  { id: 'de', name: 'გერმანია', currencies: ['EUR'], systems: ['Ria', 'MoneyGram', 'Western Union', 'SWIFT'], fee: { send: 'გამგზავნის ტარიფით; კრედოში მიღება უფასოა', receive: 'Mycredo-დან 1%, მინ. 5 ₾' } },
  { id: 'fr', name: 'საფრანგეთი', currencies: ['EUR'], systems: ['Ria', 'MoneyGram', 'Western Union'], fee: { send: 'გამგზავნის ტარიფით; კრედოში მიღება უფასოა', receive: 'Mycredo-დან 1%, მინ. 5 ₾' } },
  { id: 'gb', name: 'დიდი ბრიტანეთი', currencies: ['GBP', 'EUR'], systems: ['Ria', 'MoneyGram', 'SWIFT'], fee: { send: 'გამგზავნის ტარიფით; კრედოში მიღება უფასოა', receive: 'Mycredo-დან 1,5%, მინ. 7 ₾' } },
  { id: 'tr', name: 'თურქეთი', currencies: ['USD', 'EUR'], systems: ['Ria', 'Intel Express', 'Western Union'], fee: { send: 'გამგზავნის ტარიფით; კრედოში მიღება უფასოა', receive: 'Mycredo-დან 1%, მინ. 5 ₾' } },
  { id: 'us', top: true, name: 'აშშ', currencies: ['USD'], systems: ['Ria', 'MoneyGram', 'Western Union', 'SWIFT'], fee: { send: 'გამგზავნის ტარიფით; კრედოში მიღება უფასოა', receive: 'Mycredo-დან 1,5%, მინ. 7 ₾' } },
  { id: 'il', name: 'ისრაელი', currencies: ['USD'], systems: ['Ria', 'Western Union'], fee: { send: 'გამგზავნის ტარიფით; კრედოში მიღება უფასოა', receive: 'Mycredo-დან 1,5%, მინ. 7 ₾' } },
];

// ── Step 3 ──────────────────────────────────────────────────────────────────────────────────────────────────────

// Hero (spec #1): one campaign slot the CMS can replace; the buttons stay.
export const heroCampaign = {
  eyebrow: 'ემიგრანტებისთვის',
  title: 'შენი ბანკი საქართველოში — ჩამოსვლის გარეშე',
  text: 'გახსენი ანგარიში, შეუკვეთე ბარათი, მიიღე გზავნილები და დააგროვე ანაბარზე — საზღვარგარეთიდან, ერთი ვიდეოზარით.',
};

// Video guides in the "book a call" pop-up (sections/BookCall.jsx). Links are stand-ins (the Facebook page's videos)
// until the guides are recorded.
const VIDEOS_URL = `${FACEBOOK_URL}/videos`;
export const videoGuides = {
  new: [
    { title: 'როგორ დავჯავშნო ვიდეოზარი', length: '1:20', href: VIDEOS_URL },
    { title: 'როგორ გავიარო იდენტიფიკაცია', length: '1:45', href: VIDEOS_URL },
    { title: 'Mycredo-ს პირველი გააქტიურება', length: '2:05', href: VIDEOS_URL },
  ],
  existing: [
    { title: 'გზავნილის მიღება Mycredo-ში', length: '1:10', href: VIDEOS_URL },
    { title: 'ციფრული ბარათის გააქტიურება', length: '0:55', href: VIDEOS_URL },
    { title: 'ანაბრის გახსნა აპლიკაციაში', length: '1:30', href: VIDEOS_URL },
  ],
};
export const documents = {
  new: ['საქართველოს მოქალაქის პირადობის მოწმობა ან პასპორტი', 'ტელეფონის ნომერი და ელფოსტა', 'სმარტფონი ან კომპიუტერი კამერით', 'სტაბილური ინტერნეტი, 15 წუთი'],
  existing: ['Mycredo-ს მომხმარებელი და პაროლი', 'მოქმედი პირადობის მოწმობა ან პასპორტი — მონაცემების განახლებისთვის', 'სესხისთვის: შემოსავლის დამადასტურებელი დოკუმენტი'],
};

// Products and services (spec #9): accounts and cards as links, services as cards. Loans and deposits have their own section.
export const accounts = { icon: 'card', title: 'ანგარიშები და ბარათები', items: [
  { label: 'მიმდინარე ანგარიში', href: filtered('products/accounts') },
  { label: 'Mastercard ბარათი ემიგრანტებისთვის', href: CARD_URL },
  { label: 'ყველა ბარათი', href: filtered('products/cards') },
  { label: 'გზავნილები', href: filtered('products/remittances') },
  { label: 'გადარიცხვები', href: filtered('products/transfers') },
] };
export const services = [
  { icon: 'services', title: 'ვიდეობანკინგი', text: 'ბანკირი ვიდეოზარით, საქართველოში ჩამოსვლის გარეშე.', href: VIDEO_BANKING_URL, external: true },
  { icon: 'home', title: 'ბინოთეკა', text: 'შეიძინე უძრავი ქონება ემიგრანტებზე მორგებული პირობებით.', href: filtered('services/binoteka'), external: true },
  { icon: 'qr', title: 'Keepz-ის QR ტერმინალი', text: 'მიიღე გადახდები ციფრულად, შენზე მორგებული პირობებით.', href: filtered('services/keepz'), external: true },
  { icon: 'bell', title: 'პირადი ბანკირი', text: 'ერთი ბანკირი, რომელიც შენს საკითხებს იცნობს.', href: '#booking' },
];
export const ALL_SERVICES_URL = filtered('services');
