import { useEffect } from 'react';

// Turns a DialKit switch called `show` on and off with Shift and a letter: useShiftKey('KeyG', controller).
// `code` is the key's place, so it works with the Georgian keyboard too. Not while you type.
export function useShiftKey(code, { getValues, setValue }) {
  useEffect(() => {
    function toggle(event) {
      if (event.code !== code || !event.shiftKey || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (event.target.closest?.('input,textarea,select,[contenteditable=true]')) return;
      event.preventDefault();
      setValue('show', !getValues().show);
    }
    window.addEventListener('keydown', toggle);
    return () => window.removeEventListener('keydown', toggle);
  }, [code, getValues, setValue]);
}
