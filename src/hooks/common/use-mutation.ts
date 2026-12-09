import { useCallback, useState } from "react";
import { logger } from "~/utils/log.util";

/** Wraps a write so the UI can show a pending state; returns undefined when the call fails. */
export function useMutation<A extends unknown[], R>(tag: string, run: (...args: A) => Promise<R>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(undefined);

  const mutate = useCallback(
    async (...args: A): Promise<R | undefined> => {
      setPending(true);
      setError(undefined);
      try {
        return await run(...args);
      } catch (e) {
        logger.error(tag, "Mutation failed", e);
        setError(e);
        return undefined;
      } finally {
        setPending(false);
      }
    },
    [run, tag],
  );

  const resetError = useCallback(() => setError(undefined), []);

  return { mutate, pending, error, resetError };
}
