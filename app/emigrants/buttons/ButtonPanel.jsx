'use client';

// DialKit, "Buttons": which of the four, in which colour. The colour shows up once a style is picked; "Now" keeps the page's own.
import { useDialKit } from 'dialkit';
import { useEffect } from 'react';
import { STYLES } from './styles-list.mjs';

const saved = { persist: { storage: 'sessionStorage' } };

function ColourPanel({ onColour }) {
  const { colour, myColour } = useDialKit('Button colour', {
    colour: { type: 'select', default: 'blue', options: [{ value: 'blue', label: 'Credo blue' }, { value: 'orange', label: 'Credo orange' }, { value: 'own', label: 'My own' }] },
    myColour: { type: 'color', default: '#6d3be0' },
  }, { id: 'emigrants-button-colour', ...saved });
  useEffect(() => { onColour({ blue: 'var(--blue-500)', orange: 'oklch(0.59 0.206 35)' }[colour] ?? myColour); }, [colour, myColour, onColour]);
  return null;
}

export default function ButtonPanel({ onButtons }) {
  const { style, versions } = useDialKit('Buttons', {
    style: { type: 'select', default: 'now', options: [{ value: 'now', label: 'Now' }, ...STYLES.map(s => ({ value: s.id, label: s.label }))] },
    versions: true,
  }, { id: 'emigrants-buttons', ...saved });
  useEffect(() => { onButtons(now => ({ ...now, look: style === 'now' ? null : style, tray: versions })); }, [style, versions, onButtons]);
  return style === 'now' ? null : <ColourPanel onColour={colour => onButtons(now => now.colour === colour ? now : { ...now, colour })} />;
}
