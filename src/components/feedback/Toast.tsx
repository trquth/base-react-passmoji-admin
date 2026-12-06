import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export const TOAST_MS = 3200;
const ToastCtx = createContext<(msg: string) => void>(() => undefined);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState('');
  const t = useRef<ReturnType<typeof setTimeout>>();
  const say = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(t.current);
    t.current = setTimeout(() => setMsg(''), TOAST_MS);
  }, []);
  useEffect(() => () => clearTimeout(t.current), []);
  return (
    <ToastCtx.Provider value={say}>
      {children}
      <div role="status" aria-live="polite">{msg ? <div className="toast">{msg}</div> : null}</div>
    </ToastCtx.Provider>
  );
}
