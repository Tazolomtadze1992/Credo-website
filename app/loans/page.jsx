import ProductList from '../products/product-list';
import { fromAddress } from '../products/product-designs.mjs';
import { TABS, loans } from './loans-data.mjs';
import { PHOTOS } from './loans-photos.mjs';

export const metadata = {
  title: 'სესხები · კრედო ბანკი',
  description: 'კრედო ბანკის ყველა სესხი: პირადი, ბინისა და ავტომობილის, ბიზნესისა და აგრო.',
};

const page = { id: 'loans', title: 'სესხები', tabsLabel: 'სესხის ტიპი', panel: 'Loans page', tabs: TABS, items: loans, photos: PHOTOS };

export default async function Page({ searchParams }) {
  return <ProductList page={page} initial={fromAddress(await searchParams)} />;
}
