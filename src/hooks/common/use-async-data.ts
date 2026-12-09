import { useCallback, useEffect, useState, type DependencyList } from "react";
import { logger } from "~/utils/log.util";

export interface AsyncDataState<T> {
  data: T | undefined;
  loading: boolean;
  error: unknown;
  /** Re-run the loader (e.g. the Retry button) */
  reload: () => void;
  /** Patch the loaded data locally after a mutation */
  setData: (updater: (current: T | undefined) => T | undefined) => void;
}

/**
 * Runs `load` on mount and whenever `deps` change; stale responses are ignored.
 * Keeps the previous data while reloading so lists don't flash empty.
 */
export function useAsyncData<T>(tag: string, load: () => Promise<T>, deps: DependencyList): AsyncDataState<T> {
  const [data, setDataState] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(undefined);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      setError(undefined);
      try {
        const result = await load();
        if (alive) setDataState(result);
      } catch (e) {
        logger.error(tag, "Load failed", e);
        if (alive) setError(e);
      } finally {
        if (alive) setLoading(false);
      }
    };
    run();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback((updater: (current: T | undefined) => T | undefined) => setDataState(updater), []);

  return { data, loading, error, reload, setData };
}
