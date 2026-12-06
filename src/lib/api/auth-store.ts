/** Admin session token. Kept for the browser session only; never a passcode or secret. */
const KEY = 'pm-admin-token';
const listeners = new Set<(message: string) => void>();

export const authStore = {
  get(): string | null {
    try { return sessionStorage.getItem(KEY); } catch { return null; }
  },
  set(token: string) {
    try { sessionStorage.setItem(KEY, token); } catch { /* storage unavailable */ }
  },
  clear() {
    try { sessionStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  },
  /** Called when the API refuses the session (401). Returns an unsubscribe function. */
  onUnauthorized(fn: (message: string) => void) {
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  },
  notifyUnauthorized(message: string) {
    authStore.clear();
    listeners.forEach((fn) => fn(message));
  },
};
