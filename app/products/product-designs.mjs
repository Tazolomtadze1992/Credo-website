// The three looks of a list of products (DialKit, Design)
export const DESIGNS = [{ value: 'now', label: 'Rounded' }, { value: 'swiss', label: 'Swiss grid' }, { value: 'gray', label: 'Gray cards' }];
// The fourth, for products that have a `text`: a coloured type pill, the name, the text, the fact, the photo last (PillCard.jsx)
export const PILL = 'pill-photo';
// The fifth: the same card with the fact in a white pill on the photo
export const PRICE = 'price-photo';
export const designsFor = items => (items.every(item => item.text) ? [...DESIGNS, { value: PILL, label: 'Pill and photo' }, { value: PRICE, label: 'Price on photo' }] : DESIGNS);
// The address: ?tab= the tab. The look, from DialKit: ?photos=bank the bank's pictures, ?design=swiss the Swiss grid, ?design=gray
// gray cards, ?design=pill-photo the fourth, ?design=price-photo the fifth, ?row=4, ?columns=0, ?sides=0, ?corners=20, ?pill=0 no type on
// the photos and the full names. ?embed=1 hides the panel.
export const fromAddress = ({ tab, photos, design, row, columns, sides, corners, pill, embed }) => ({ tab, photos, design, row, columns, sides, corners, pill, embed: embed === '1' });
