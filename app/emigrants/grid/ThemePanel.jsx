'use client';

// The orange theme (app/theme-orange.css) was too much orange at once and is put away, 18 Dec 2026. The page is blue; this switch
// shows only at /emigrants?dials=all.
import { useDialKit } from 'dialkit';
import { useEffect } from 'react';

export default function ThemePanel({ onTheme }) {
  const { theme } = useDialKit('Theme', {
    theme: { type: 'select', default: 'blue', options: [{ value: 'blue', label: 'Blue (now)' }, { value: 'orange', label: 'Orange' }] },
  }, { id: 'emigrants-theme', persist: { storage: 'sessionStorage' } });
  useEffect(() => { onTheme(theme); }, [theme, onTheme]);
  return null;
}
