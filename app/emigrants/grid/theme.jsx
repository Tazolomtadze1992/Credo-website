'use client';

// The page's colours: 'blue' (as it is) or 'orange' (app/theme-orange.css), picked in DialKit. CSS follows data-theme on <html>;
// useTheme() is for what is drawn in code or is a picture: the globe, the three step scenes and the Mycredo banner.
import { createContext, useContext } from 'react';

export const Theme = createContext('blue');
export const useTheme = () => useContext(Theme);
