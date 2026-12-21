'use client';

// A test on /emigrants (app/emigrants/buttons): while a button style is picked in DialKit, Button and MoreLink are drawn by it.
// Without one, and on every other page, this is null and they are themselves. Goes away once a style is chosen.
import { createContext, useContext } from 'react';

export const ButtonLook = createContext(null);
export const useButtonLook = () => useContext(ButtonLook);
