import { useCallback, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { DreamSnap } from '../data';

/**
 * Owns the native <dialog>. The last opened snap stays rendered after closing so the
 * exit transition has content; the dialog itself decides whether it is open.
 * showModal() runs while the opener still has focus, so the browser returns focus to it on close.
 */
export function useSnapDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [snap, setSnap] = useState<DreamSnap | null>(null);

  const open = useCallback((next: DreamSnap) => {
    flushSync(() => setSnap(next));
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  return { dialogRef, snap, open };
}
