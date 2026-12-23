'use client';

// The Swiss grid version of the page (DialKit, Page design): the same page, with more lines on it. useLines() is true there, and four
// parts answer: the steps stand in a dashed frame, the offers hang under a line with plus marks, and the transfers and the
// rates stand in the full grid the products always have. Everything else is one page, so a change to it shows in both.
import { createContext, useContext } from 'react';

// Three designs of the page: 'swiss', 'now' (before the Swiss grid) and 'asked', the changes the bank asked for (22 Dec 2026).
// 'asked' started as the same page as 'now'. Its changes go behind useAsked(), so the other two stay as they are.
export const Design = createContext('now');
export const useLines = () => useContext(Design) === 'swiss';
export const useAsked = () => useContext(Design) === 'asked';

// How loans, deposits and products stand there as one section (../range/Range.jsx), in one of six looks; null in the other designs, which have the old two sections
export const RangeLook = createContext('app');
export const useRangeLook = () => { const look = useContext(RangeLook); return useAsked() ? look : null; };

// Transfers and currency rates: off there unless DialKit turns them on (his ask, 23 Dec 2026); the other two designs always have them
export const TransfersShown = createContext(false);
export const useTransfersShown = () => { const shown = useContext(TransfersShown); return !useAsked() || shown; };

// The calculators we have made, on the page in that design only (../calculators/CalculatorSection.jsx); null hides them
export const CalculatorLook = createContext('big');
export const useCalculatorLook = () => { const look = useContext(CalculatorLook); return useAsked() && look !== 'none' ? look : null; };

// The navigation over the page, in all three designs: 'ours', 'line', 'plate', 'strip' or 'pills' (Header.jsx)
export const NavigationLook = createContext('ours');

// What is still being tried there in DialKit. Once picked, this goes away.
// loans: 'lines' as in the present design, 'open' under a line with plus marks, 'full' in the whole grid.
// steps: left of the picture, as /expats (../steps/Steps.jsx): 'open' short rows of which the picked one opens, on a round gray
// plate, or 'openFrame' in the dashed frame; 'plate' and 'side' all texts stacked, on the plate or in the frame; 'rail' on a line.
// tabs: how the tabs over a section and the form's first question look (../sections/TabLooks.jsx). fields: the booking form's boxes (../booking/field-looks.module.css).
export const FIRST_LOOKS = { loans: 'full', steps: 'window', tabs: 'line', fields: 'line' };
export const Looks = createContext(FIRST_LOOKS);
export const useLoansGrid = () => { const { loans } = useContext(Looks); return useLines() && loans !== 'lines' ? loans : null; };
// The design before the Swiss grid has the same steps as it, one open in the white window (his ask, 21 Dec 2026)
export const useStepsLook = () => { const { steps } = useContext(Looks); return !useLines() ? 'window' : steps !== 'now' ? steps : null; };
export const useTabsLook = () => { const { tabs } = useContext(Looks); return useLines() && tabs !== 'now' ? tabs : null; };
export const useFieldsLook = () => { const { fields } = useContext(Looks); return useLines() && fields !== 'now' ? fields : null; };
