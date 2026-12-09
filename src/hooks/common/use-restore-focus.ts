import { useCallback, useLayoutEffect, useRef } from "react";

/**
 * Radix returns focus to a `Dialog.Trigger`, but our modals are opened by state and have none.
 * Remember what had focus when `open` turned true and hand it back on close.
 * Spread the returned `onCloseAutoFocus` onto `Dialog.Content`.
 */
export function useRestoreFocus(open: boolean) {
  const opener = useRef<HTMLElement | null>(null);

  // Layout effects run before Radix moves focus into the dialog (its FocusScope uses a passive effect)
  useLayoutEffect(() => {
    if (open) opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }, [open]);

  const onCloseAutoFocus = useCallback((event: Event) => {
    event.preventDefault();
    const target = opener.current;
    opener.current = null;
    if (target?.isConnected) target.focus();
  }, []);

  return { onCloseAutoFocus };
}
