// Content of the page, in the order of the "სეგმენტების ჯორნი, ტაბებით" wireframe (ექსპატები tab, level 1).
// Prices, rates, fees and hours are placeholders for the bank to confirm.
const IMG = "/assets/expats";
// this site has no deposits page yet, so they open on the bank's own site
const DEPOSITS_URL = "https://credobank.ge/en/products/deposits?filter=expats";

// TODO: the video banking URL
export const VIDEO_CALL_HREF = "#";
export const OFFERS_HREF = "/promotions?filter=expats";

/* 1 · Hero campaign strip (CURATED: one current campaign) */
export const HERO_CAMPAIGN = {
  /* on the carpet badge */
  badge: "აქცია",
  deadline: "31 იანვრამდე",
  href: "#packages",
};

/* The expats Facebook group, linked beside the service centers (TODO: its address) */
export const FACEBOOK_HREF = "#";

/* 4 · Expat Package & Credo Rcheuli (CURATED) */

export const PACKAGES = [
  {
    id: "expat",
    name: "Expat Package",
    tagline: "ყოველდღიური ბანკი საქართველოში",
    includes: ["მიმდინარე ანგარიში GEL · USD · EUR", "სადებეტო ბარათი", "Mycredo ინგლისურად", "ექსპატ სერვისცენტრები", "პირადი ექსპატ ბანკირი"],
    monthly: { standard: 15, promo: 0 },
    yearly: { standard: 150, promo: 120 },
    promoNote: "აქცია: პირველი 3 თვე 0 ₾",
    cta: "მოითხოვე პაკეტი",
    href: "#banker",
    featured: true,
  },
  {
    id: "rcheuli",
    name: "კრედო რჩეული",
    tagline: "პრემიუმ მომსახურება",
    includes: ["ყველაფერი Expat Package-დან", "პრემიუმ ბარათი", "განსაკუთრებული პირობები ანაბრებსა და სესხებზე", "კონსიერჟის მომსახურება", "ლაუნჯი აეროპორტებში"],
    monthly: { standard: 60, promo: 50 },
    yearly: { standard: 600, promo: 500 },
    cta: "გახდი რჩეული",
    href: "https://credobank.ge/rcheuli",
  },
];

/* 5 · Promotions (QUERY: banking offers for expats), four cards in one row.
   `end` is the offer's last day (Tbilisi); the card counts the days left to it.
   TODO: the real end dates from the offers CMS */

export const PROMOTIONS = [
  {
    title: "სპეციალური შეთავაზება ექსპატებისთვის",
    image: `${IMG}/offer-anniversary.png`,
    end: "2026-12-31",
    href: "#packages",
  },
  {
    title: "ავტო სესხი E-Motions-ში მანქანის შესაძენად!",
    image: `${IMG}/offer-auto.png`,
    end: "2027-01-31",
    href: "#loans",
  },
  {
    title: "ვიდეობანკი უცხო ქვეყნის მოქალაქეებისთვის",
    image: `${IMG}/offer-videobank.png`,
    end: "2026-12-31",
    href: "#onboarding",
  },
  {
    title: "პრემიუმ საბანკო მომსახურება",
    image: "/assets/expats/premium-banking.png",
    end: "2027-01-15",
    href: "#packages",
  },
];

/* 6 · Products & services (QUERY), one list; `icon` is a ProductIcon kind */

// TODO: the all-services page
export const SERVICES_HREF = "#";

export const PRODUCTS = [
  { title: "ანგარიშები და ბარათები", icon: "card", text: "მრავალვალუტიანი ანგარიში და ბარათი", href: "#" },
  { title: "სესხები", icon: "loan", text: "სამომხმარებლო, ავტო და იპოთეკური", href: "/loans" },
  { title: "ანაბრები", icon: "deposit", text: "ვადიანი და მოთხოვნამდე ანაბრები", href: DEPOSITS_URL },
  { title: "ბინოთეკა", icon: "home", text: "ბინის შეძენა საქართველოში", href: "#" },
  { title: "დაზღვევა", icon: "shield", text: "ჯანმრთელობის, ქონების და მოგზაურობის", href: "#" },
  { title: "და-ყა-ვი", icon: "split", text: "განვადება პარტნიორ მაღაზიებში", href: "#" },
];

export const SERVICES = [
  { title: "საერთაშორისო გადარიცხვები", icon: "transfer", text: "SWIFT, SEPA და ბარათის ნომრით", href: "#transfers" },
  { title: "ფულადი გზავნილები", icon: "remittance", text: "Western Union, MoneyGram და სხვა", href: "#" },
  { title: "ვალუტის გადაცვლა", icon: "exchange", text: "Mycredo-ში და ფილიალში", href: "#transfers" },
  { title: "ვიდეობანკი", icon: "video", text: "მომსახურება ვიდეოზარით", href: "#onboarding" },
  { title: "Mycredo", icon: "phone", text: "ბანკი ტელეფონში, ინგლისურად", href: "#mycredo" },
  { title: "ექსპატ სერვისცენტრები", icon: "pin", text: "თბილისსა და ბათუმში", href: "#locations" },
];

/* 7 / 8 · Loans and deposits, one block with a switch; the calculator opens in a window */
export const ALL_LOANS_HREF = "/loans";
export const ALL_DEPOSITS_HREF = DEPOSITS_URL;

export const LOANS = [
  {
    id: "consumer",
    href: "/loans",
    title: "სამომხმარებლო სესხი",
    text: "თანხა ნებისმიერი მიზნისთვის.",
    tone: "secondary",
    min: 1000,
    max: 50000,
    termMin: 6,
    termMax: 60,
    nominal: 0.18,
    effective: 0.204,
    currencies: ["GEL", "USD"],
  },
  {
    id: "mortgage",
    href: "/loans",
    title: "იპოთეკური სესხი",
    text: "შეიძინე ბინა საქართველოში გრძელი ვადით.",
    tag: "პოპულარული",
    tone: "primary",
    min: 20000,
    max: 500000,
    termMin: 24,
    termMax: 240,
    nominal: 0.11,
    effective: 0.124,
    currencies: ["GEL", "USD", "EUR"],
  },
  {
    id: "auto",
    href: "/loans",
    title: "ავტო სესხი",
    text: "ახალი, მეორადი ან ელექტრომობილი.",
    tag: "E-Motions",
    tone: "positive",
    min: 5000,
    max: 100000,
    termMin: 12,
    termMax: 72,
    nominal: 0.15,
    effective: 0.168,
    currencies: ["GEL", "USD"],
  },
];

export const DEPOSITS = [
  {
    id: "term",
    href: "#",
    title: "ვადიანი ანაბარი",
    text: "შეინახე თანხა ფიქსირებული სარგებლით.",
    points: [
      "საწყისი თანხა **300 ₾** ან სხვა ვალუტა",
      "**11%**-მდე სარგებელი წლიურად",
      "მაქსიმუმ **24 თვის** ვადით",
      "სარგებელი **ყოველთვიურად ან ვადის ბოლოს**",
    ],
    min: 300,
    currencies: ["GEL", "USD", "EUR"],
    termMin: 3,
    termMax: 24,
    rate: 0.11,
    tone: "positive",
    payout: "ყოველთვიურად ან ვადის ბოლოს",
  },
  {
    id: "growth",
    href: "#",
    title: "ზრდადი ანაბარი",
    text: "რაც უფრო დიდხანს ინახავ, მით მეტს იღებ.",
    points: [
      "საწყისი თანხა **1 000 ₾** ან სხვა ვალუტა",
      "**12%**-მდე სარგებელი წლიურად",
      "მაქსიმუმ **36 თვის** ვადით",
      "სარგებელი **ვადის ბოლოს**",
    ],
    min: 1000,
    currencies: ["GEL", "USD"],
    termMin: 12,
    termMax: 36,
    rate: 0.12,
    tone: "primary",
    payout: "ვადის ბოლოს",
  },
  {
    id: "demand",
    href: "#",
    title: "მოთხოვნამდე ანაბარი",
    text: "დააგროვე შეზღუდვების გარეშე.",
    points: ["საწყისი თანხა **0 ₾**", "**6%** სარგებელი წლიურად", "**უვადო**", "თანხის დამატება და გატანა **ნებისმიერ დროს**"],
    min: 0,
    currencies: ["GEL", "USD", "EUR", "GBP"],
    termMin: 1,
    termMax: 24,
    rate: 0.06,
    tone: "secondary",
    payout: "ყოველთვიურად",
  },
];

/* 9 · Mycredo */
export const MYCREDO = {
  title: "ჩამოტვირთე Mycredo",
  text: "მართე ფული ერთ აპში, ინგლისურადაც.",
};

/* 10 · International transfers (comparison) */
export const TRANSFERS = [
  { name: "SWIFT გადარიცხვა", currencies: "USD · EUR · GBP", fee: "0.2%, მინ. 15 ₾", time: "1–3 სამუშაო დღე" },
  { name: "მიმდინარე ანგარიშზე", currencies: "USD · EUR", fee: "10 ₾-დან", time: "1–2 სამუშაო დღე" },
  { name: "ბარათის ნომრით", currencies: "USD · EUR", fee: "1.5%", time: "წუთებში" },
  { name: "ევროპიდან მომენტალური ჩარიცხვა", currencies: "EUR", fee: "უფასო", time: "წამებში" },
];

/* 11 · Service centers: contacts next to the map */
export const CONTACTS = [
  { title: "WhatsApp", detail: "+995 32 2 42 42 42", icon: "/assets/expats/contact-whatsapp.svg", href: "https://wa.me/995322424242", tone: "positive" },
  { title: "ცხელი ხაზი", detail: "+995 32 2 42 42 42", icon: "/assets/expats/contact-phone.svg", href: "tel:+995322424242", tone: "secondary" },
] ;

/* 11 · Expat service centers, for the list and the map (Credo-website's expats centers, variant A).
   Coordinates from OpenStreetMap; the Saburtalo one resolves only to the street, so its pin is
   approximate — directions search by address, which finds the branch itself. */

export const CENTERS = [
  { id: "aghmashenebeli", city: "თბილისი", district: "ჩუღურეთი", address: "დავით აღმაშენებლის გამზ. 55", place: "55 Davit Aghmashenebeli Ave., Tbilisi", lat: 41.70572, lng: 44.8004 },
  { id: "chavchavadze", city: "თბილისი", district: "ვაკე", address: "ი. ჭავჭავაძის გამზ. 16", place: "16 I. Chavchavadze Ave., Tbilisi", lat: 41.70899, lng: 44.77551 },
  { id: "gamsakhurdia", city: "თბილისი", district: "საბურთალო", address: "კ. გამსახურდიას ქ. 6", place: "6 K. Gamsakhurdia St., Tbilisi", lat: 41.71505, lng: 44.77943 },
  { id: "batumi", city: "ბათუმი", district: "რუსთაველი", address: "შ. ხიმშიაშვილის ქ. 1", place: "1 Sh. Khimshiashvili St., Batumi", lat: 41.64414, lng: 41.6188 },
];

/* Opening hours, Tbilisi time; day 0 is Sunday. The same at every center. */
export const OPENING = {
  1: ["10:00", "17:30"],
  2: ["10:00", "17:30"],
  3: ["10:00", "17:30"],
  4: ["10:00", "17:30"],
  5: ["10:00", "17:30"],
  6: ["10:15", "12:15"],
};

export const directionsUrl = (c) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Credo Bank, ${c.place}, Georgia`)}`;
export const appleMapsUrl = (c) => `https://maps.apple.com/?daddr=${c.lat},${c.lng}&q=${encodeURIComponent("Credo Bank")}`;
