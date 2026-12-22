import ProductList from '../products/product-list';
import { fromAddress } from '../products/product-designs.mjs';
import { KINDS, PHOTOS, TABS, insurance } from './insurance-data.mjs';

export const metadata = {
  title: 'დაზღვევები · კრედო ბანკი',
  description: 'კრედო ბანკის ყველა დაზღვევა: ჯანმრთელობის, ავტომობილის, ქონებისა და აგრო.',
};

const page = { id: 'insurance', title: 'დაზღვევები', tabsLabel: 'დაზღვევის ტიპი', panel: 'Insurance page', tabs: TABS, items: insurance, photos: PHOTOS, kinds: KINDS };

export default async function Page({ searchParams }) {
  return <ProductList page={page} initial={fromAddress(await searchParams)} />;
}
