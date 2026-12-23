// The bank's 12 insurances. The tabs and their order are from marketing's wireframe (22 Dec 2026, "დაზღვევის ლენდინგი"), which draws
// eight of them; the other four are on the bank's site and in her filter version.
// `fact`: the one thing a card says. Each is from the product's page on credobank.ge, checked 22 Dec 2026, not from the wireframe:
// some of its facts are on no page of the bank (3 წუთში, ევაკუატორი 24/7, ვეტერინარის დასკვნით). The bank confirms them before launch.
const page = slug => `https://credobank.ge/products/${slug}`;
const picture = id => `https://imagedelivery.net/d_EE26O5eWcJDRYn-qMBOg/${id}/public`;

export const TABS = [['all', 'ყველა'], ['health', 'ჯანმრთელობა'], ['auto', 'ავტო'], ['property', 'ქონება'], ['agro', 'აგრო'], ['other', 'სხვა']];
// The type in a pill on the photo, in the ყველა tab only (22 Dec 2026). None for სხვა: "other" says nothing.
export const KINDS = Object.fromEntries(TABS.filter(([id]) => id !== 'all' && id !== 'other'));

// `before`: the start of a name that the pill says already
// `short`: a long fact cut to one line, for the pill on the photo (Price on photo)
// `text`: a sentence more, for the Pill and photo design only. From the same pages of the bank, read 23 Dec 2026.
export const insurance = [
  { id: 'puls', group: 'health', before: 'ჯანმრთელობის დაზღვევა - ', title: 'პულსი', fact: 'წელიწადში 960 ₾', text: 'პირადი ექიმი, ამბულატორია და 24-საათიანი ცხელი ხაზი.', href: page('puls'), photo: picture('8a403be2-1192-409d-2022-661347435300') },
  { id: 'medplus', group: 'health', before: 'ჯანმრთელობის დაზღვევა - ', title: 'მედ+', fact: 'წელიწადში 600 ₾', text: 'გეგმური და გადაუდებელი მომსახურება, მედიკამენტები და სტომატოლოგია.', href: page('insurance-med-plus'), photo: picture('19d984d2-c2f6-4b51-d25b-0b4b541d9500') },
  { id: 'medmax', group: 'health', before: 'ჯანმრთელობის დაზღვევა - ', title: 'მედ მაქსი', fact: 'წელიწადში 960 ₾-დან', text: 'ოჯახის ექიმი, მედიკამენტები და 30 000 ₾-მდე ლიმიტი.', href: page('insurance-med-max'), photo: picture('fd06c082-57a4-4911-f703-0219ab351d00') },
  { id: 'vitamini', group: 'health', before: 'ჯანმრთელობის დაზღვევა - ', title: 'ვიტამინი', fact: 'წელიწადში 1 188 ₾', text: 'პირადი ექიმი, ვიზიტი ბინაზე და კვლევები რჩეული მომხმარებლებისთვის.', href: page('health-insurance-vitamini'), photo: picture('f20469b1-e7aa-4bad-d157-0db894d0ed00') },
  { id: 'visitor', group: 'health', before: 'ჯანმრთელობის დაზღვევა - ', title: 'ვიზიტორი', fact: '3 თვე 180 ₾', text: 'გადაუდებელი დახმარება საქართველოში ჩამოსული უცხოელებისთვის.', href: page('visitors-insurance'), photo: picture('a9dd7ada-b16a-429f-eb26-a25b910fbf00') },
  { id: 'welcomer', group: 'health', before: 'ჯანმრთელობის დაზღვევა - ', title: 'WELCOMER', fact: '1 თვე 90 ₾', text: '24/7 სამედიცინო დახმარება უცხო ქვეყნის მოქალაქეებისთვის.', href: page('insurance-welcomer'), photo: picture('daece533-8222-4e30-eff0-f5f6718b3c00') },
  { id: 'casco', group: 'auto', title: 'ავტომობილის დაზღვევა', fact: 'ავტომობილი, მძღოლი და მგზავრები', short: 'მძღოლი და მგზავრებიც', text: 'სრული დაცვა გზაზე, რომელსაც განვადებით შეიძენ.', href: page('car-insurance-castco'), photo: picture('70d5f037-408d-4bcd-7b78-dbe977052300') },
  // Under სხვა in the wireframe; the bank sells it for cars only
  { id: 'tpl', group: 'auto', title: 'მესამე პირის წინაშე პასუხისმგებლობის დაზღვევა', fact: 'ტექნიკური დახმარება გზაზე 24/7', short: 'დახმარება გზაზე 24/7', text: 'ფარავს ზარალს, რომელსაც გზაზე სხვას მიაყენებ.', href: page('car-insurance-tpl'), photo: picture('cf9a65c2-3199-476f-549b-16358e90e800') },
  { id: 'property', group: 'property', title: 'ქონების დაზღვევა', fact: 'ხანძარი, წყალდიდობა და ქურდობა', short: 'ხანძარი და ქურდობა', text: 'დაიცავი შენი სახლი, რისკებსა და ლიმიტს თავად ირჩევ.', href: page('property-insurance'), photo: picture('ddfec074-ef77-4464-cfec-6d2bd831c800') },
  { id: 'crop', group: 'agro', title: 'მოსავლის დაზღვევა', fact: '70%-მდე სახელმწიფო იხდის', short: '70%-მდე სახელმწიფოსგან', text: 'დაიცავი მოსავალი სეტყვის, წყალდიდობისა და ყინვისგან.', href: page('crop-insurance'), photo: picture('fb281250-4cf7-4a8a-331f-a6c22761b400') },
  // The page's first price; lower down it lists 33.60 for ten or more animals in some regions
  { id: 'cattle', group: 'agro', title: 'მსხვილფეხა რქოსანი პირუტყვის დაზღვევა', fact: 'წელიწადში 48 ₾-დან', text: 'ხანძარი, სტიქია, ტრავმები და დაავადებები ერთ პოლისში.', href: page('cattle-insurance'), photo: picture('661b515e-0965-4e85-059a-140a18b53600') },
  { id: 'benefits', group: 'other', title: 'დაზღვევა და მეტი', fact: 'აფთიაქში 40%-იანი ფასდაკლება', short: 'აფთიაქში 40% ფასდაკლება', text: 'სიცოცხლის დაზღვევა და პირადი ექიმის მომსახურება.', href: page('benefits-and-more'), photo: picture('97f6790d-044a-4e45-36c9-0eb1f3303f00') },
];

// The new photos, to compare with the bank's in DialKit. `at`: which part of the photo the 16:9 card shows; the top right corner is under the type's pill, so no faces there.
// The father and child are the wireframe's photo for პულსი; her other two (forest, mountain) carry the bank's drawn shield, so
// they are left out. Unsplash and MJ Pro photos load from their servers while we choose; the picked ones go into public/assets.
// MJ Pro by ciguleva (mjpro.ai): AI-made, free for own projects, credited. A photo's page: https://mjpro.ai/image/collections/<path>
const mjpro = (path, at) => ({ src: `https://img.mjpro-img.com/v1600/collections/${path}.webp`, at });
const unsplash = (id, at) => ({ src: `https://images.unsplash.com/photo-${id}?w=1000&q=75&auto=format&fit=crop`, at });
const own = (path, more) => ({ src: `/assets/${path}`, ...more });

export const PHOTOS = {
  puls: own('insurance/health.webp', { at: '50% 0%' }),
  medplus: unsplash('1542037104857-ffbb0b9155fb', '50% 0%'),
  medmax: mjpro('v82-preview/a_low_angle_shot_captures_two_people_running_up_a_sunlit_gras_58c414cd-d89d-49b0-826d-435646e9ad7b_2', '50% 38%'),
  vitamini: mjpro('beauty/macro_texture_of_a_cut_lemon_texture_minimalist_--ar_34_--sre_a13fa1d0-5f6d-4636-b89a-050f386be99c_0', '50% 25%'),
  visitor: mjpro('beauty/happy_instagram_feed_street_cool_amature_photography_--no_blu_ad0e5678-337c-4eaf-8720-7505e4289b62_2', '50% 22%'),
  welcomer: unsplash('1436491865332-7a61a109cc05'),
  casco: own('auto-loan/silver-crossover.webp', { cutout: true, at: '50% 20%' }),
  tpl: mjpro('beauty/visual_gaps_--chaos_100_--ar_34_--raw_--sref_6083444921_71978_93aaa846-9507-4866-96a1-bf553e374798_0', '50% 55%'),
  property: mjpro('v82/rural_life_--chaos_30_--ar_45_--exp_20_--sref_6546641181_4465_7f61d440-c378-48c5-b106-760c1755b69b_0', '50% 0%'),
  crop: mjpro('v82-preview/nature_editorial_photo_plum_--chaos_50_--ar_34_--exp_30_--raw_1f5bbcbf-7e9d-4512-b005-bee0c4fad4e7_3', '50% 0%'),
  cattle: unsplash('1570042225831-d98fa7577f1e'),
  benefits: unsplash('1584308666744-24d5c474f2ae'),
};
