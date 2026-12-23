// The small signs inside links, buttons, lists and fields. They take the colour of the words beside them.
// Product icons that move are in LiveIcon.jsx.
const Line = ({ box = 24, size, width = 1.4, d }) => <svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const Shape = ({ box, size, d }) => <svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} fill="currentColor" aria-hidden="true"><path d={d} /></svg>;

// Goes somewhere: the end of a link or an action
export const Arrow = ({ size = 18 }) => <Line size={size} d="M5 12h14M13 6l6 6-6 6" />;
// One thing in a list of what you get or need: a filled circle (Central Icons, round filled)
export const CheckFilled = ({ size = 24 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2ZM15.5805 9.97493C15.8428 9.65434 15.7955 9.18183 15.4749 8.91953C15.1543 8.65724 14.6818 8.70449 14.4195 9.02507L10.4443 13.8837L9.03033 12.4697C8.73744 12.1768 8.26256 12.1768 7.96967 12.4697C7.67678 12.7626 7.67678 13.2374 7.96967 13.5303L9.96967 15.5303C10.1195 15.6802 10.3257 15.7596 10.5374 15.7491C10.749 15.7385 10.9463 15.6389 11.0805 15.4749L15.5805 9.97493Z" /></svg>;
// The picked row of a menu
export const Tick = () => <Line box={16} size={16} width={1.7} d="m3.5 8.4 3 3 6-6.6" />;
// One page back or forward; down: opens a list
export const Caret = ({ back, down }) => <Line box={16} size={16} width={1.5} d={down ? 'm4 6.25 4 4 4-4' : back ? 'm9.75 4-4 4 4 4' : 'm6.25 4 4 4-4 4'} />;
// Went up or down, beside the number
export const Change = ({ up }) => <Line box={10} size={10} d={up ? 'M5 8.5V1.5M2 4.5l3-3 3 3' : 'M5 1.5v7M2 5.5l3 3 3-3'} />;
export const Cross = ({ size = 20 }) => <Line size={size} width={1.5} d="M6 6l12 12M18 6 6 18" />;
// The two currencies change places
export const Swap = ({ size = 20 }) => <Line size={size} width={1.5} d="M8 4v16M8 4 4.5 7.5M8 4l3.5 3.5M16 20V4m0 16-3.5-3.5M16 20l3.5-3.5" />;
// Before a note that explains the numbers above it
export const Info = ({ size = 20 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11.500v4.500M12 8v.01" /></svg>;
// On a video's picture
export const Play = ({ size = 18 }) => <Shape box={24} size={size} d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />;
// Beside its word: stop or carry on an animation
export const PlayPause = ({ paused }) => <Shape box={12} size={12} d={paused ? 'M2.5 1.5v9l8-4.500z' : 'M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z'} />;
// Until when: before a date or the days left (Central Icons)
export const Clock = ({ size = 14 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 7.75V12L14.75 14.75M21.25 12C21.25 17.1086 17.1086 21.25 12 21.25C6.89137 21.25 2.75 17.1086 2.75 12C2.75 6.89137 6.89137 2.75 12 2.75C17.1086 2.75 21.25 6.89137 21.25 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
// A shop without a logo of its own
export const Store = ({ size = 20, width = 1.7 }) => <Line size={size} width={width} d="M4 9.5 5.5 4h13L20 9.5M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12.5V20h13v-7.5M10 20v-4.5h4V20" />;
