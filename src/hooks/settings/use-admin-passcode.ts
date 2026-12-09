import { useCallback, useState } from "react";
import { settingsService } from "~/container/app.singleton";
import { runWithLoading } from "~/hooks/common/use-loading-gate";
import { errorMessage } from "~/utils/api-error.util";
import { showToast } from "@/components/common/toast";

/** "Make a new admin passcode": confirm, make, show once. The passcode lives only in this state until the modal closes. */
export function useAdminPasscode() {
  const [confirming, setConfirming] = useState(false);
  const [passcode, setPasscode] = useState<string[] | null>(null);

  const ask = useCallback(() => setConfirming(true), []);
  const cancel = useCallback(() => setConfirming(false), []);
  const make = useCallback(async () => {
    setConfirming(false);
    const r = await runWithLoading("Making a new passcode…", (signal) => settingsService.newAdminPasscode(signal));
    if (!r.ok) return showToast(errorMessage(r.error), "error");
    setPasscode(r.value);
  }, []);
  const close = useCallback(() => setPasscode(null), []);
  const copy = useCallback(async () => {
    if (!passcode) return;
    try {
      await navigator.clipboard.writeText(passcode.join(""));
      showToast("Passcode copied.");
    } catch {
      showToast("Could not copy. Select the passcode manually.", "error");
    }
  }, [passcode]);

  return { confirming, ask, cancel, make, passcode, close, copy };
}
