'use client';

// Gives every Button and MoreLink inside the picked style (LabButton.jsx) and paints its colour on <html>, so windows have it too.
import { useLayoutEffect, useMemo } from 'react';
import { ButtonLook } from '../../../components/button-look';
import ButtonTray from './ButtonTray';
import LabButton from './LabButton';
import { readColour, shades } from './shades.mjs';

export default function Buttons({ look, colour, tray, children }) {
  const Look = useMemo(() => look && function PickedButton(props) { return <LabButton key={look} look={look} {...props} />; }, [look]);
  useLayoutEffect(() => {
    if (!look || !colour) return;
    const root = document.documentElement, list = Object.entries(shades(readColour(colour)));
    list.forEach(([name, rgb]) => root.style.setProperty(name, `rgb(${rgb.join(' ')})`));
    return () => list.forEach(([name]) => root.style.removeProperty(name));
  }, [look, colour]);
  return <ButtonLook value={Look}>{children}{look && tray && <ButtonTray look={look} />}</ButtonLook>;
}
