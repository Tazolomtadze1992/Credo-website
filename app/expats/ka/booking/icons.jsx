// The small signs of the booking form, from Credo-website's components/icons.jsx. They take the colour of the words beside them.
const Line = ({ box = 24, size, width = 1.4, d }) => <svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

// The picked row of a menu
export const Tick = () => <Line box={16} size={16} width={1.7} d="m3.5 8.4 3 3 6-6.6" />;
// One page back or forward
export const Caret = ({ back }) => <Line box={16} size={16} width={1.5} d={back ? 'm9.75 4-4 4 4 4' : 'm6.25 4 4 4-4 4'} />;
