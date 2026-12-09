import { useCallback } from "react";
import { authService } from "~/container/app.singleton";
import { useAuthStore } from "~/stores/auth/auth.store";
import { runWithLoading } from "~/hooks/common/use-loading-gate";

export function useSignOut() {
  return useCallback(async () => {
    await runWithLoading("Signing you out…", () => authService.signOut());
    useAuthStore.getState().end("You've signed out.", true);
  }, []);
}
