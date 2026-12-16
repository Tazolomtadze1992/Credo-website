// The small signs inside links, buttons, lists and fields. They take the colour of the words beside them.
// Product icons that move are in LiveIcon.jsx.
const Line = ({ box = 24, size, width = 1.4, d }) => <svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const Shape = ({ box, size, d }) => <svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} fill="currentColor" aria-hidden="true"><path d={d} /></svg>;

// Goes somewhere: the end of a link or an action
export const Arrow = ({ size = 18 }) => <Line size={size} d="M5 12h14M13 6l6 6-6 6" />;
// One thing in a list of what you get or need
export const Check = ({ size = 18 }) => <Line size={size} d="m5 12.5 4.5 4.5L19 7.5" />;
// The picked row of a menu
export const Tick = () => <Line box={16} size={16} width={1.7} d="m3.5 8.4 3 3 6-6.6" />;
// One page back or forward
export const Caret = ({ back }) => <Line box={16} size={16} width={1.5} d={back ? 'm9.75 4-4 4 4 4' : 'm6.25 4 4 4-4 4'} />;
// Went up or down, beside the number
export const Change = ({ up }) => <Line box={10} size={10} d={up ? 'M5 8.5V1.5M2 4.5l3-3 3 3' : 'M5 1.5v7M2 5.5l3 3 3-3'} />;
export const Cross = ({ size = 20 }) => <Line size={size} width={1.5} d="M6 6l12 12M18 6 6 18" />;
// The two currencies change places
export const Swap = ({ size = 20 }) => <Line size={size} width={1.5} d="M8 4v16M8 4 4.5 7.5M8 4l3.5 3.5M16 20V4m0 16-3.5-3.5M16 20l3.5-3.5" />;
// On a video's picture
export const Play = () => <Shape box={24} size={18} d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />;
// Beside its word: stop or carry on an animation
export const PlayPause = ({ paused }) => <Shape box={12} size={12} d={paused ? 'M2.5 1.5v9l8-4.500z' : 'M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z'} />;
