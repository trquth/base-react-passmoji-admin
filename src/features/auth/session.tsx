import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { api, authStore } from '@/lib/api';
import { useToast } from '@/components/feedback';


interface SessionValue {
  signedIn: boolean;
  signIn: (passcode: string) => Promise<void>;
  signOut: () => Promise<void>;
}
const Ctx = createContext<SessionValue | null>(null);

export function useSession(): SessionValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSession must be used inside SessionProvider');
  return v;
}

/** Admin session. The flag only says "signed in"; secrets are never stored in the browser. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState(() => authStore.get() !== null);
  const say = useToast();
  const idleMin = useRef(30);

  const signIn = useCallback(async (passcode: string) => {
    await api.adminSignIn(passcode);
    setSignedIn(authStore.get() !== null);
  }, []);
  const signOut = useCallback(async () => {
    try { await api.adminSignOut(); } finally { setSignedIn(false); }
  }, []);

  // the API refused the session (expired, rotated away, signed out elsewhere)
  useEffect(() => authStore.onUnauthorized((message) => { setSignedIn(false); say(message); }), [say]);

  // idle timeout: read the setting when signed in, reset on any activity
  useEffect(() => {
    if (!signedIn) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const arm = () => {
      clearTimeout(timer);
      if (idleMin.current <= 0) return;
      timer = setTimeout(() => { authStore.clear(); setSignedIn(false); say('You were signed out after being inactive.'); }, idleMin.current * 60_000);
    };
    api.getSettings().then((s) => { if (!stopped) { idleMin.current = s.admin.idleMin; arm(); } }).catch(() => arm());
    const events = ['pointerdown', 'keydown', 'visibilitychange'] as const;
    events.forEach((e) => window.addEventListener(e, arm));
    return () => { stopped = true; clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, arm)); };
  }, [signedIn, say]);

  const value = useMemo(() => ({ signedIn, signIn, signOut }), [signedIn, signIn, signOut]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
