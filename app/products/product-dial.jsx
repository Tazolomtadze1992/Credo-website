'use client';

// Review only: the DialKit panel of the offers page (promo-dial.jsx) for a list of products: the design, the cards in a row, and the
// Swiss grid's lines and corners. No windows here, so without that panel's two window rows. Once picked, remove this file.
import { DialRoot, useDialKit } from 'dialkit';
import 'dialkit/styles.css';
import '../promotions/promo-dial.css';
import { useEffect, useState } from 'react';
import DialTips from '../../components/DialTips';
import ColumnsView from '../emigrants/grid/ColumnsView';
import SpacingView from '../emigrants/grid/SpacingView';
import { TIPS as OFFER_TIPS } from '../promotions/promo-dial-tips.mjs';
import { CORNERS, ROWS } from '../promotions/promo-swiss';

const PHOTOS = [{ value: 'new', label: 'New' }, { value: 'bank', label: "Bank's" }];
const TIPS = {
  ...OFFER_TIPS,
  Design: 'გვერდის მთელი სახე. Rounded: მომრგვალებული ფოტოები თეთრ ფონზე, ხაზების გარეშე. Swiss grid: ბარათები ბადეში, ხაზებითა და პლიუსებით. Gray cards: Rounded, ოღონდ ბარათებს ნაცრისფერი ფონი ყოველთვის აქვს. Pill and photo (მხოლოდ დაზღვევებში): ფერადი ტიპი ხატულით, სახელი, ტექსტი, ფაქტი და ფოტო ბოლოში. Price on photo: იგივე ბარათი, ოღონდ ფასი თეთრ პილშია ფოტოზე.',
  Photos: 'ბარათების ფოტოები. New: ახალი ფოტოები. Bank\'s: ბანკის საიტის ახლანდელი სურათები.',
  Pill: 'დაზღვევის ტიპი ფოტოს კუთხეში, მხოლოდ ყველა-ს ტაბში. On: ტიპი ფოტოზეა და სახელი მოკლეა. Off: ფოტო სუფთაა და სახელი სრულად წერია.',
};

export default function ProductDial({ name, designs, look, photos, setPhotos, pill, setPill }) {
  const { chooseDesign, chooseRow, setColumns, setSides, setCorners } = look;
  const [initial] = useState({ ...look, photos, pill });
  const picked = useDialKit(name, {
    design: { type: 'select', options: designs, default: initial.design },
    photos: { type: 'select', options: PHOTOS, default: initial.photos },
    ...(initial.pill !== undefined && { pill: initial.pill }), // only for cards that say their type
    inARow: { type: 'select', options: ROWS, default: initial.row },
    columnLines: initial.columns,
    sideLines: initial.sides,
    corners: { type: 'select', options: CORNERS, default: initial.corners },
  }, { id: 'products' });
  useEffect(() => chooseDesign(picked.design), [picked.design, chooseDesign]);
  useEffect(() => setPhotos(picked.photos), [picked.photos, setPhotos]);
  useEffect(() => { if (picked.pill !== undefined) setPill(picked.pill); }, [picked.pill, setPill]);
  useEffect(() => chooseRow(picked.inARow), [picked.inARow, chooseRow]);
  useEffect(() => setColumns(picked.columnLines), [picked.columnLines, setColumns]);
  useEffect(() => setSides(picked.sideLines), [picked.sideLines, setSides]);
  useEffect(() => setCorners(picked.corners), [picked.corners, setCorners]);
  return <>
    <DialRoot position="bottom-right" theme="light" defaultOpen={window.innerWidth > 700} productionEnabled />
    <ColumnsView />
    <SpacingView />
    <DialTips tips={{ ...TIPS, [name]: OFFER_TIPS['Offers page'] }} />
  </>;
}
