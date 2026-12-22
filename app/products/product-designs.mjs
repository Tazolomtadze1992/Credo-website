// The three looks of a list of products (DialKit, Design)
export const DESIGNS = [{ value: 'now', label: 'Rounded' }, { value: 'swiss', label: 'Swiss grid' }, { value: 'gray', label: 'Gray cards' }];
// The address: ?tab= the tab. The look, from DialKit: ?photos=bank the bank's pictures, ?design=swiss the Swiss grid, ?design=gray
// gray cards, ?row=4, ?columns=0, ?sides=0, ?corners=20, ?pill=0 no type on
// the photos and the full names. ?embed=1 hides the panel.
export const fromAddress = ({ tab, photos, design, row, columns, sides, corners, pill, embed }) => ({ tab, photos, design, row, columns, sides, corners, pill, embed: embed === '1' });
