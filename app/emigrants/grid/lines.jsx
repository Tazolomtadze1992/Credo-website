'use client';

// The Swiss grid version of the page (DialKit, Page design): the same page, with more lines on it. useLines() is true there, and four
// parts answer: the steps stand in a dashed frame, the offers hang under a line with plus marks, and the transfers and the
// rates stand in the full grid the products always have. Everything else is one page, so a change to it shows in both.
import { createContext, useContext } from 'react';

export const Lines = createContext(false);
export const useLines = () => useContext(Lines);

// What is still being tried there in DialKit. Once picked, this goes away.
// loans: 'lines' as in the present design, 'open' under a line with plus marks, 'full' in the whole grid.
// steps: left of the picture, as /expats (../steps/Steps.jsx): 'open' short rows of which the picked one opens, on a round gray
// plate, or 'openFrame' in the dashed frame; 'plate' and 'side' all texts stacked, on the plate or in the frame; 'rail' on a line.
// tabs: how the tabs over a section and the form's first question look (../sections/TabLooks.jsx). fields: the booking form's boxes (../booking/field-looks.module.css).
export const FIRST_LOOKS = { loans: 'full', steps: 'window', tabs: 'line', fields: 'line' };
export const Looks = createContext(FIRST_LOOKS);
export const useLoansGrid = () => { const { loans } = useContext(Looks); return useLines() && loans !== 'lines' ? loans : null; };
export const useStepsLook = () => { const { steps } = useContext(Looks); return useLines() && steps !== 'now' ? steps : null; };
export const useTabsLook = () => { const { tabs } = useContext(Looks); return useLines() && tabs !== 'now' ? tabs : null; };
export const useFieldsLook = () => { const { fields } = useContext(Looks); return useLines() && fields !== 'now' ? fields : null; };
