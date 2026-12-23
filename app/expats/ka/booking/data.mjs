// What the expats booking form asks about. Expats live in Georgia, so it comes first; the rest are where many of them come from.
// Offsets are winter time (December); "სხვა" lets them pick an offset.
export const PRIVACY_URL = 'https://credobank.ge/data-protection';

export const topics = ['ანგარიში და ბარათი', 'სესხი', 'ანაბარი', 'Expat Package', 'ბიზნეს ანგარიში', 'სხვა'];

export const countries = [
  { id: 'ge', name: 'საქართველო', dial: '+995', utc: 4 },
  { id: 'de', name: 'გერმანია', dial: '+49', utc: 1 },
  { id: 'us', name: 'აშშ', dial: '+1', utc: -5 },
  { id: 'gb', name: 'გაერთიანებული სამეფო', dial: '+44', utc: 0 },
  { id: 'il', name: 'ისრაელი', dial: '+972', utc: 2 },
  { id: 'tr', name: 'თურქეთი', dial: '+90', utc: 3 },
  { id: 'ru', name: 'რუსეთი', dial: '+7', utc: 3 },
  { id: 'ua', name: 'უკრაინა', dial: '+380', utc: 2 },
  { id: 'other', name: 'სხვა', dial: '+', utc: null },
];

export const TBILISI_UTC = 4;
// When the bankers work, Tbilisi time: a stand-in. The form offers only the hours that fall in it.
export const BANKER_HOURS = { from: 10, to: 18 };
