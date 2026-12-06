import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { LoadingModal } from './LoadingModal';

export const SLOW_MS = 8000;
type Run = <T>(title: string, fn: () => Promise<T>) => Promise<T>;
const BusyCtx = createContext<Run>((_t, fn) => fn());

/** Wrap any backend action: shows the loading modal while it runs. */
export const useBusy = () => useContext(BusyCtx);

export function BusyProvider({ children, slowMs = SLOW_MS }: { children: ReactNode; slowMs?: number }) {
  const [title, setTitle] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const pending = useRef(0);

  const run = useCallback<Run>(async (t, fn) => {
    pending.current += 1;
    setTitle(t);
    setSlow(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSlow(true), slowMs);
    try {
      return await fn();
    } finally {
      pending.current -= 1;
      if (pending.current === 0) {
        clearTimeout(timer.current);
        setTitle(null);
        setSlow(false);
      }
    }
  }, [slowMs]);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <BusyCtx.Provider value={run}>
      {children}
      {title ? <LoadingModal title={title} slow={slow} onClose={() => setTitle(null)} /> : null}
    </BusyCtx.Provider>
  );
}
