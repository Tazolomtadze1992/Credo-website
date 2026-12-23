// The products of /emigrants, for everyone: without the emigrants filter in the links, and ბინოთეკა in words that fit all.
import { products } from '../emigrants/emigrants-data.mjs';

const TEXT = { binoteka: 'იპოვე და შეიძინე უძრავი ქონება.' };
export const ALL_SERVICES = 'https://credobank.ge/services';
export const homeProducts = products.map(p => ({ ...p, href: p.href.split('?')[0], description: TEXT[p.id] ?? p.description }));
