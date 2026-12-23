// The picks of the DialKit panels in the page's address, so a link opens what its sender sees (22 Dec 2026), as on /promotions.
// Only what is not the default is written: /emigrants?design=variant-3. The defaults live here; VersionPanel.jsx takes them from here.
// A link with any pick in it is the whole truth for the panels its design shows. Without one, the tab keeps what was last picked in it.
import { FIRST_LOOKS } from './lines';

export const FIRST = {
  page: { design: 'swiss', navigation: 'ours', titles: 'big' },
  swiss: { corners: '8', overhang: 12, lines: 'now', ...FIRST_LOOKS },
  transfers: { transfers: false },
  range: { look: 'app' },
  calculator: { look: 'big' },
};
export const IDS = { page: 'emigrants-version', swiss: 'emigrants-swiss-2', transfers: 'emigrants-transfers', range: 'emigrants-range', calculator: 'emigrants-calculator-2' };

// These sections go by their number in the address: section3=on, section4=rates
const NAMES = { transfers: { transfers: 'section3' }, range: { look: 'section4' }, calculator: { look: 'section5' } };
const nameOf = (panel, key) => NAMES[panel]?.[key] ?? key;
// Two of the designs have old names in the code
const DESIGNS = { now: 'before', asked: 'variant-3' };
// Removed on 23 Dec 2026: an old link to one of them, or a tab that has it saved, opens with the default
const GONE = { navigation: ['tabs', 'quiet'], section4: ['now', 'rows', 'follow', 'expats', 'rates', 'both', 'photos', 'photosRates', 'panel', 'bigRate', 'cardsOpen'] };
const isGone = (panel, key, value) => Boolean(GONE[nameOf(panel, key)]?.includes(value));
const fromLink = word => Object.keys(DESIGNS).find(key => DESIGNS[key] === word) ?? word;

const OF_DESIGN = { swiss: ['swiss'], asked: ['transfers', 'range', 'calculator'] };
const panelsOf = design => ['page', ...(OF_DESIGN[design] ?? [])];
const namesOf = panel => Object.keys(FIRST[panel]).map(key => nameOf(panel, key));

function forget() {
  for (const [panel, first] of Object.entries(FIRST)) try {
    const at = `dialkit:${IDS[panel]}`, saved = JSON.parse(sessionStorage.getItem(at));
    const gone = Object.keys(first).filter(key => isGone(panel, key, saved?.values?.[key]));
    for (const key of gone) saved.values[key] = first[key];
    if (gone.length) sessionStorage.setItem(at, JSON.stringify(saved));
  } catch { /* storage is off or broken */ }
}

// Before the panels start: puts the link's picks where DialKit looks for the saved ones. Saved versions stay.
export function readLink() {
  forget();
  const query = new URLSearchParams(location.search);
  if (!Object.keys(FIRST).flatMap(namesOf).some(name => query.has(name))) return;
  const design = fromLink(query.get('design') ?? FIRST.page.design);
  for (const panel of panelsOf(design)) {
    const values = {};
    for (const [key, first] of Object.entries(FIRST[panel])) {
      const asked = query.get(nameOf(panel, key)), picked = isGone(panel, key, asked) ? null : asked;
      values[key] = picked === null ? first : typeof first === 'number' ? Number(picked) : typeof first === 'boolean' ? picked === 'on' : key === 'design' ? design : picked;
    }
    try {
      const at = `dialkit:${IDS[panel]}`, saved = JSON.parse(sessionStorage.getItem(at)) ?? {};
      if (Object.keys(values).every(key => saved.values?.[key] === values[key])) continue;
      sessionStorage.setItem(at, JSON.stringify({ version: 1, values, baseValues: values, presets: saved.presets ?? [], activePresetId: null }));
    } catch { /* storage is off or broken: the page opens on its defaults */ }
  }
}

function change(edit) {
  const url = new URL(location.href);
  edit(url.searchParams);
  if (url.href !== location.href) history.replaceState(null, '', url);
}

export const writeLink = (panel, values) => change(query => {
  for (const [key, first] of Object.entries(FIRST[panel])) {
    if (values[key] === first) query.delete(nameOf(panel, key));
    else query.set(nameOf(panel, key), key === 'design' ? DESIGNS[values[key]] ?? values[key] : typeof first === 'boolean' ? (values[key] ? 'on' : 'off') : values[key]);
  }
});

// The picks of panels this design does not show leave the address (they stay saved in the tab)
export const clearOthers = design => change(query => {
  for (const panel of Object.keys(FIRST)) if (!panelsOf(design).includes(panel)) for (const name of namesOf(panel)) query.delete(name);
});
