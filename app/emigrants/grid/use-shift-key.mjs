import { useEffect, useState } from 'react';

// On and off with Shift and a letter: const show = useShiftKey('KeyG'). Kept until the browser tab closes.
// `code` is the key's place, so it works with the Georgian keyboard too. Not while you type.
export function useShiftKey(code) {
  const [show, setShow] = useState(() => sessionStorage.getItem(`shift-${code}`) === '1');
  useEffect(() => { sessionStorage.setItem(`shift-${code}`, show ? '1' : '0'); }, [code, show]);
  useEffect(() => {
    function toggle(event) {
      if (event.code !== code || !event.shiftKey || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (event.target.closest?.('input,textarea,select,[contenteditable=true]')) return;
      event.preventDefault();
      setShow(on => !on);
    }
    window.addEventListener('keydown', toggle);
    return () => window.removeEventListener('keydown', toggle);
  }, [code]);
  return show;
}
