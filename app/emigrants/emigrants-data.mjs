// Source: https://credobank.ge/emigrants, checked 2026-11-17.
// Product copy and destinations follow the live page; typos there are corrected.
export const PRIVACY_URL = 'https://credobank.ge/data-protection';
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
  { id: 'loans', icon: 'loan', title: 'სესხები', description: 'სამომხმარებლო, იპოთეკური და საკრედიტო ისტორიის სესხი.', href: filtered('products/loans') },
  { id: 'keepz', icon: 'qr', title: 'Keepz QR', description: 'მიიღე გადახდები QR კოდით, POS\u00a0ტერმინალის გარეშე.', href: filtered('services/keepz-qr-terminal') },
  { id: 'services', icon: 'services', title: 'სერვისები', description: 'ვიდეობანკინგი, პირადი ბანკირი და სხვა.', href: filtered('services') },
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
// The codes to pick from in the phone field: the countries above first, then Georgia, then the rest by name.
export const phoneCodes = [
  ...countries.filter(c => c.id !== 'other'),
  { id: 'ge', name: 'საქართველო', dial: '+995' },
  { id: 'au', name: 'ავსტრალია', dial: '+61' },
  { id: 'at', name: 'ავსტრია', dial: '+43' },
  { id: 'az', name: 'აზერბაიჯანი', dial: '+994' },
  { id: 'ae', name: 'არაბთა საემიროები', dial: '+971' },
  { id: 'ar', name: 'არგენტინა', dial: '+54' },
  { id: 'nz', name: 'ახალი ზელანდია', dial: '+64' },
  { id: 'by', name: 'ბელარუსი', dial: '+375' },
  { id: 'be', name: 'ბელგია', dial: '+32' },
  { id: 'br', name: 'ბრაზილია', dial: '+55' },
  { id: 'bg', name: 'ბულგარეთი', dial: '+359' },
  { id: 'dk', name: 'დანია', dial: '+45' },
  { id: 'eg', name: 'ეგვიპტე', dial: '+20' },
  { id: 'ee', name: 'ესტონეთი', dial: '+372' },
  { id: 'jp', name: 'იაპონია', dial: '+81' },
  { id: 'in', name: 'ინდოეთი', dial: '+91' },
  { id: 'ie', name: 'ირლანდია', dial: '+353' },
  { id: 'is', name: 'ისლანდია', dial: '+354' },
  { id: 'ca', name: 'კანადა', dial: '+1' },
  { id: 'qa', name: 'კატარი', dial: '+974' },
  { id: 'lv', name: 'ლატვია', dial: '+371' },
  { id: 'lt', name: 'ლიეტუვა', dial: '+370' },
  { id: 'lu', name: 'ლუქსემბურგი', dial: '+352' },
  { id: 'mt', name: 'მალტა', dial: '+356' },
  { id: 'mx', name: 'მექსიკა', dial: '+52' },
  { id: 'md', name: 'მოლდოვა', dial: '+373' },
  { id: 'no', name: 'ნორვეგია', dial: '+47' },
  { id: 'pt', name: 'პორტუგალია', dial: '+351' },
  { id: 'ro', name: 'რუმინეთი', dial: '+40' },
  { id: 'ru', name: 'რუსეთი', dial: '+7' },
  { id: 'za', name: 'სამხრეთ აფრიკა', dial: '+27' },
  { id: 'kr', name: 'სამხრეთ კორეა', dial: '+82' },
  { id: 'sa', name: 'საუდის არაბეთი', dial: '+966' },
  { id: 'rs', name: 'სერბეთი', dial: '+381' },
  { id: 'sk', name: 'სლოვაკეთი', dial: '+421' },
  { id: 'si', name: 'სლოვენია', dial: '+386' },
  { id: 'am', name: 'სომხეთი', dial: '+374' },
  { id: 'uz', name: 'უზბეკეთი', dial: '+998' },
  { id: 'ua', name: 'უკრაინა', dial: '+380' },
  { id: 'hu', name: 'უნგრეთი', dial: '+36' },
  { id: 'fi', name: 'ფინეთი', dial: '+358' },
  { id: 'kw', name: 'ქუვეითი', dial: '+965' },
  { id: 'kz', name: 'ყაზახეთი', dial: '+7' },
  { id: 'se', name: 'შვედეთი', dial: '+46' },
  { id: 'ch', name: 'შვეიცარია', dial: '+41' },
  { id: 'cz', name: 'ჩეხეთი', dial: '+420' },
  { id: 'cn', name: 'ჩინეთი', dial: '+86' },
  { id: 'hr', name: 'ხორვატია', dial: '+385' },
];
export const TBILISI_UTC = 4;
// When the bankers work, Tbilisi time: a stand-in. The form offers only the hours that fall in it.
export const BANKER_HOURS = { from: 10, to: 18 };

export const PHONE = '+995 32 2 42 42 42';
export const CARD_URL = 'https://credobank.ge/products/mastercard-debit-card-for-emigrants';
export const LOAN_FORM_URL = filtered('products/loans');
export const DEPOSITS_URL = filtered('products/deposits');

// Calculator (spec #8). Each loan counts with the bank's "from" rate and its effective rate (credobank.ge, checked 2026-12-16);
// the mortgage is in dollars. `terms`, in months, are the lengths offered as chips, within the bank's limits.
export const calcLoans = [
  { id: 'mortgage', label: 'იპოთეკური', rate: 8.5, effective: 10.76, months: 120, terms: [36, 60, 84, 120], amount: 60000, symbol: '$' },
  { id: 'consumer', label: 'სამომხმარებლო', rate: 10.9, effective: 18.9, months: 48, terms: [12, 24, 36, 48], amount: 10000 },
  { id: 'credit', label: 'საკრედიტო ისტორიისთვის', rate: 17, effective: 30.15, months: 24, terms: [12, 24, 36, 60], amount: 5000 },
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
  { id: 'send', label: 'გააგზავნე', receiveLabel: 'როგორ მიიღებენ', receive: ['Mycredo-ში, ანგარიშზე ან ბარათზე, წამებში', 'ნაღდად, ნებისმიერ ფილიალში'] },
  { id: 'receive', label: 'მიიღე', receiveLabel: 'როგორ მიიღებ', receive: ['სისტემის აგენტთან, ნაღდად', 'ბანკის ანგარიშზე, თუ სისტემა ამას იძლევა'] },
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

// Hero (spec #1): one campaign slot the CMS can replace; the button stays.
export const heroCampaign = {
  title: 'შენი ბანკი საქართველოში ჩამოსვლის გარეშე',
  text: 'გახსენი ანგარიში, შეუკვეთე ბარათი, მიიღე გზავნილები და დააგროვე ანაბარზე საზღვარგარეთიდან, ერთი ვიდეოზარით.',
};

// Video guides in the "book a call" pop-up (sections/BookCall.jsx). Links are stand-ins (the Facebook page's videos)
// until the guides are recorded; the pictures are stills of the page's own steps and of Mycredo.
const VIDEOS_URL = `${FACEBOOK_URL}/videos`;
export const videoGuides = {
  new: [
    { title: 'როგორ დავჯავშნო ვიდეოზარი', poster: '/assets/emigrants/video-book.webp', length: '1:20', href: VIDEOS_URL },
    { title: 'როგორ გავიარო იდენტიფიკაცია', poster: '/assets/emigrants/video-identify.webp', length: '1:45', href: VIDEOS_URL },
    { title: 'Mycredo-ს პირველი გააქტიურება', poster: '/assets/emigrants/video-mycredo.webp', length: '2:05', href: VIDEOS_URL },
  ],
  existing: [
    { title: 'გზავნილის მიღება Mycredo-ში', length: '1:10', href: VIDEOS_URL },
    { title: 'ციფრული ბარათის გააქტიურება', length: '0:55', href: VIDEOS_URL },
    { title: 'ანაბრის გახსნა აპლიკაციაში', length: '1:30', href: VIDEOS_URL },
  ],
};
export const documents = {
  new: ['საქართველოს მოქალაქის პირადობის მოწმობა ან პასპორტი', 'ტელეფონის ნომერი', 'სმარტფონი ან კომპიუტერი კამერით', 'სტაბილური ინტერნეტი, 15 წუთი'],
  existing: ['Mycredo-ს მომხმარებელი და პაროლი', 'მოქმედი პირადობის მოწმობა ან პასპორტი მონაცემების განახლებისთვის', 'სესხისთვის: შემოსავლის დამადასტურებელი დოკუმენტი'],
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
