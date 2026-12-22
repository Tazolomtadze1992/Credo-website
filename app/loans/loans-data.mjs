// The 15 loans of credobank.ge/products/loans (the Georgian page; the English one shows six), in the bank's own order.
// Names, amounts and terms are from each loan's page, checked 22 Dec 2026; the bank confirms them before launch.
// `fact`: the one thing a card says, the most you can borrow. Three pages give no amount, so theirs is another fact from the
// same page. No rates here: a rate never stands without its effective one, and that is too much for a card.
const page = slug => `https://credobank.ge/products/${slug}`;
// The bank's present pictures, from its own server, until there are real photos for all.
const picture = id => `https://imagedelivery.net/d_EE26O5eWcJDRYn-qMBOg/${id}/public`;

export const TABS = [['all', 'ყველა'], ['personal', 'პირადი'], ['home', 'ბინა და ავტო'], ['business', 'ბიზნესი და აგრო']];

export const loans = [
  { id: 'digital', group: 'personal', title: 'სესხი ციფრულად', fact: '70 000 ₾-მდე', href: '/loans/digital-loan', photo: picture('c4b03492-6753-47f5-ec4e-ccae98a02600') },
  { id: 'auto', group: 'home', title: 'ავტო სესხი', fact: '72 თვემდე', href: '/auto-loan', photo: picture('c3f8bb6e-0962-43dd-cdc5-db96e16bd500') },
  { id: 'mortgage', group: 'home', title: 'იპოთეკური სესხი', fact: '500 000 ₾-მდე', href: page('mortgage-loan'), photo: picture('959aacd2-43c7-4135-edc8-c7a715928900') },
  { id: 'credit', group: 'personal', title: 'სესხი საკრედიტო ისტორიის გასაუმჯობესებლად', fact: '40 000 ₾-მდე', href: page('loan-to-improve-your-credit-history'), photo: picture('28bd2fd7-22a8-4c51-0f9a-42d5d97ea500') },
  { id: 'student', group: 'personal', title: 'სტუდენტური სესხი', fact: '20 000 ₾-მდე', href: page('student-loan'), photo: picture('13342a2f-6938-4e9b-432c-97359714c800') },
  // The bank's title is a sentence (ჩამოიყვანე სასურველი ავტომობილი ამერიკიდან - ავტო სესხით); here it is a name, like the others.
  { id: 'import', group: 'home', title: 'ავტომობილის ჩამოყვანა ამერიკიდან', fact: 'შემოსავლის დადასტურების გარეშე', href: page('auto-import'), photo: picture('4c9398c2-7934-485e-a6ed-e5cc64def000') },
  { id: 'agro', group: 'business', title: 'სესხი აგრო შემოსავლის საფუძველზე', fact: '100 000 ₾-მდე', href: page('agro-loan'), photo: picture('eff9a402-fd80-4e24-c169-7e290ed51100') },
  { id: 'agrocredit', group: 'business', title: 'შეღავათიანი აგროკრედიტი', fact: '600 000 ₾-მდე', href: page('preferential-agrocredit'), photo: picture('88892870-65a2-445a-5813-cc4eb83bb400') },
  { id: 'consumer', group: 'personal', title: 'სამომხმარებლო სესხი', fact: '40 000 ₾-მდე', href: page('consumer-loan'), photo: picture('a0f2f955-01b5-4686-b29b-5ea8c1cc7400') },
  { id: 'deposit', group: 'personal', title: 'ანაბრით უზრუნველყოფილი სესხი', fact: 'ანაბრის მოცულობის შესაბამისად', href: page('deposit-secured-loan'), photo: picture('2581554c-afff-4dc1-39fc-0522a8084f00') },
  { id: 'remittance', group: 'personal', title: 'ფულადი გზავნილით უზრუნველყოფილი სესხი', fact: '30 000 ₾-მდე', href: page('remittance-secured-loan'), photo: picture('7f3bf4d3-a068-4358-f1d4-486df1710b00') },
  { id: 'overdraft', group: 'personal', title: 'სახელფასო ოვერდრაფტი', fact: '5 000 ₾-მდე', href: page('overdraft'), photo: picture('0a12debb-02e5-41c0-6631-5516ac8ba900') },
  { id: 'business', group: 'business', title: 'ბიზნეს სესხი ინდ. მეწარმეებისთვის', fact: '150 000 ₾-მდე', href: page('business-loan'), photo: picture('37b9c7a5-b854-4961-d9cc-6a8d6de79300') },
  { id: 'startup', group: 'business', title: 'სტარტ-აპ სესხი', fact: '250 000 ₾-მდე', href: page('startup-business-loan'), photo: picture('c89210c1-9f19-4cd9-0b7c-296c30283e00') },
  { id: 'tourism', group: 'business', title: 'ტურისტული სესხი', fact: '150 000 ₾-მდე', href: page('turistuli-biznes-sesxi'), photo: picture('92124384-c5cb-4ea1-e1c7-ecda4006b100') },
];
