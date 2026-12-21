// Shades derived in OKLCH from Credo's coral (H 29.48) and blue (H 232.094).
// sRGB hex is used at the Three.js / canvas boundary; every shade is in gamut.
export const GLOBE_COLORS = Object.freeze({
  coral: '#fc6250',
  blue: '#1e6e91',
  pointNeutral: '#d3d0d0', // oklch(0.86 0.003 29.48)
  coralSoft: '#f4b1a6',   // oklch(0.82 0.08 29.48)
  coralMist: '#f5d6d1',   // oklch(0.9 0.035 29.48)
  blueSoft: '#7fafc9',    // oklch(0.73 0.064 232.094)
  blueMist: '#b8d2e1',    // oklch(0.85 0.035 232.094)
});

// What the globe is drawn with: its glassy surface and edge, the dots from one side to the other, the routes, and the fainter routes.
const set = ({ coral, coralSoft, coralMist, blue, blueSoft, blueMist }) => ({
  surface: blue, rim: blueMist,
  points: [coral, blueSoft, blue],
  routes: [[coral, coralSoft], [blue, blueSoft], [coralSoft, coral]],
  simpleRoutes: [[blueSoft, blueMist], [coralSoft, coralMist], [blueMist, blueSoft]],
});
// The orange theme (app/theme-orange.css): the orange at hue 35, and grays where the blue was
const ORANGE = { coral: '#f94916', coralSoft: '#fdad99', coralMist: '#fdcec1', blue: '#8e8b8b', blueSoft: '#fe8264', blueMist: '#fdcec1' };
export const GLOBE_PALETTES = { blue: set(GLOBE_COLORS), orange: { ...set(ORANGE), points: ['#f94916', '#fb5a2e', '#686565'] } };
