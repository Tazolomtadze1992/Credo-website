import Promotions from './promotions-client';

export const metadata = {
  title: 'შეთავაზებები · კრედო ბანკი',
  description: 'კრედო ბანკის საბანკო შეთავაზებები — ქეშბექი, ფასდაკლებები და აქციები ბარათებზე, სესხებსა და გადარიცხვებზე.',
};

const list = value => (typeof value === 'string' && value ? value.split(',') : undefined);

// The filters live in the URL (credobank.ge/promotions/bank?…), so a filtered list can be shared.
export default async function Page({ searchParams }) {
  const q = await searchParams;
  return <Promotions initial={{
    aud: q?.audience === 'business' ? 'business' : 'personal',
    size: q?.size, seg: q?.filter, pkg: q?.pkg, sort: q?.sort, q: q?.q,
    status: list(q?.status), line: list(q?.category), product: list(q?.product),
  }} />;
}
