import Promotions from './promotions-client';

export const metadata = {
  title: 'შეთავაზებები · კრედო ბანკი',
  description: 'კრედო ბანკის საბანკო შეთავაზებები — ქეშბექი, ფასდაკლებები და აქციები ბარათებზე, სესხებსა და გადარიცხვებზე.',
};

const list = value => (typeof value === 'string' && value ? value.split(',') : undefined);

// The filters live in the URL (credobank.ge/promotions/bank?…), so a filtered list can be shared.
export default async function Page({ searchParams }) {
  const q = await searchParams;
  // ?v=1 Drawer · 2 Sidebar (the filter presentations to compare); the Swiss grid, 3 in a row, both lines and corners 8 by default: ?design=now the design before it, ?row=4, ?columns=0 no lines between the columns, ?sides=0 none down the sides, ?corners=20; ?window=…, ?lines=two the term and place on two lines how the window's parts are set apart; ?marks=… icons on the cards' term and place; ?limit=… the და-ყა-ვი limit in an offer's window; ?where=… the addresses.
  const v = Number.parseInt(q?.v, 10);
  return <Promotions initial={{
    v: v >= 1 && v <= 2 ? v - 1 : 0, design: q?.design, row: q?.row, columns: q?.columns, sides: q?.sides, corners: q?.corners, window: q?.window, lines: q?.lines, marks: q?.marks, limit: q?.limit, where: q?.where, tab: q?.tab, offer: q?.offer, partner: q?.partner,
    // ?embed=1: shown inside the phone frame of /prototypes/mobile-menu, so the review panel stays hidden.
    embed: q?.embed === '1',
    aud: q?.audience === 'business' ? 'business' : 'personal',
    size: q?.size, seg: q?.filter, pkg: q?.pkg, sort: q?.sort, q: q?.q,
    status: list(q?.status), line: list(q?.category), product: list(q?.product),
    // და-ყა-ვი only: channel (ოფლაინი → city), sub-category, installment term.
    channel: list(q?.channel), city: list(q?.city), subcat: list(q?.subcat), term: list(q?.term),
  }} />;
}
