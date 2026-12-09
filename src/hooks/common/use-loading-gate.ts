import { AppConstants } from "~/constants/app-constants";
import { useLoadingStore } from "~/stores/loading/loading.store";

export type GateResult<T> = { ok: true; value: T } | { ok: false; error: unknown; cancelled?: boolean };

/**
 * Runs a write behind the shared loading modal: it opens at once, turns "slow" after `slowMs`, Cancel aborts the request,
 * and it closes when the task settles. A failure closes it and is returned, so the caller shows it where the action started.
 */
export function runWithLoading<T>(title: string, task: (signal: AbortSignal) => Promise<T>, message?: string, slowMs = AppConstants.SLOW_LOADING_MS): Promise<GateResult<T>> {
  const controller = new AbortController();
  const store = useLoadingStore.getState();
  store.show({ open: true, title, message, slow: false, done: false, cancelled: false, cancelAction: undefined });
  return new Promise((resolve) => {
    let settled = false;
    const settle = (r: GateResult<T>) => {
      if (settled) return;
      settled = true;
      clearTimeout(slowTimer);
      useLoadingStore.getState().reset();
      resolve(r);
    };
    const slowTimer = setTimeout(() => {
      useLoadingStore.getState().show({
        slow: true,
        cancelAction: () => {
          controller.abort();
          useLoadingStore.getState().show({ cancelled: true, slow: false, cancelAction: undefined });
          setTimeout(() => settle({ ok: false, error: new Error("cancelled"), cancelled: true }), 1200);
        },
      });
    }, slowMs);
    task(controller.signal).then(
      (value) => settle({ ok: true, value }),
      (error) => settle({ ok: false, error }),
    );
  });
}

/** Hook form for components: `const { run } = useLoadingGate()` */
export function useLoadingGate() {
  return { run: runWithLoading };
}
