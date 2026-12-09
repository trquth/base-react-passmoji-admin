import { authService } from "~/container/app.singleton";
import { useAuthStore } from "~/stores/auth/auth.store";

/** Restores the session before the first render and loads the admin behind it */
export function restoreSession(): void {
  if (!authService.restore()) return;
  useAuthStore.getState().start(null);
  void authService.loadMe().then((admin) => {
    if (admin && useAuthStore.getState().signedIn) useAuthStore.getState().setAdmin(admin);
  });
}
