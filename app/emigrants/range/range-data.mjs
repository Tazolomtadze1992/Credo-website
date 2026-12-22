// The whole range in one section (Range.jsx, only in Variant 3): the eight products, the six loans and deposits with
// their rates, and the photos. Names, texts and links come from emigrants-data.mjs and loans-data.mjs, so nothing is written twice.
import { products as groups, VIDEO_BANKING_URL } from '../emigrants-data.mjs';
import { products as money } from '../sections/loans-data.mjs';

// Stand-ins until the bank sends its own: what the money is for, not a picture of banking. `at` keeps the subject in the crop.
const unsplash = (id, at) => ({ src: w => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`, at });
const local = (path, at) => ({ src: () => `/assets/${path}`, at });
export const PHOTOS = {
  tbilisi: unsplash('1679663946918-29dbe810caf8', '60% 50%'),
  flat: unsplash('1666585958641-4f70887372a1', '36% 50%'),
  kitchen: unsplash('1556911220-bff31c812dba'),
  grapes: unsplash('1598897893004-df11da13128a', '50% 44%'),
  child: unsplash('1508767279710-1445ad3b14d6', '58% 60%'),
  baker: unsplash('1560427183-4efd29c38997', '62% 50%'),
  table: unsplash('1782038523014-831222a83f32', '48% 60%'),
  city: unsplash('1579479943201-e79a63bd36df', '50% 60%'),
  sea: local('savings/positano-kevin-mcmahon.webp'),
  laptop: unsplash('1563013544-824ae1b704d3'),
  shop: unsplash('1556742049-0cfed4f6a45d', '40% 50%'),
  phone: unsplash('1592890288564-76628a30a657', '60% 50%'),
};

const group = id => groups.find(p => p.id === id);
const VIDEO = { id: 'video', title: 'ვიდეობანკინგი', description: 'ბანკირი ვიდეოზარით, საქართველოში ჩამოსვლის გარეშე.', href: VIDEO_BANKING_URL };
// `photo`: its own. `photos`: the four around the words (WordsPhotos.jsx).
export const range = [
  { ...group('loans'), photo: 'flat' },
  { ...group('deposits'), photo: 'grapes' },
  { ...group('cards'), photo: 'laptop' },
  { ...group('remittances'), photo: 'table' },
  { ...group('transfers'), photo: 'phone' },
  { ...group('binoteka'), photo: 'tbilisi' },
  { ...group('keepz'), photo: 'shop' },
  { ...VIDEO, photo: 'city' },
];
export const others = range.slice(2);
export const only = ids => ids.map(id => range.find(p => p.id === id));

// A loan never shows its rate without the effective one, so `note` always stands beside the number.
const withPhoto = (id, photo) => {
  const p = money.find(x => x.id === id), [label, number, after] = p.main;
  return { ...p, photo, number, after, note: p.kind === 'loan' ? `${label.replace('წლიური, ', '')}, ${p.second}` : null };
};
export const loans = [withPhoto('mortgage', 'flat'), withPhoto('consumer', 'kitchen'), withPhoto('credit', 'baker')];
export const deposits = [withPhoto('term', 'grapes'), withPhoto('growing', 'child'), withPhoto('saving', 'sea')];
// The same twelve in four groups of three
export const sets = [
  { ...range[0], items: loans },
  { ...range[1], items: deposits },
  { id: 'daily', title: 'ყოველდღიური', photo: 'table', items: only(['cards', 'remittances', 'transfers']) },
  { id: 'services', title: 'სერვისები', photo: 'tbilisi', items: only(['binoteka', 'keepz', 'video']) },
];

export const external = { target: '_blank', rel: 'noreferrer' };
