import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runWithLoading } from "../use-loading-gate";
import { useLoadingStore } from "~/stores/loading/loading.store";

describe("runWithLoading", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => { vi.useRealTimers(); useLoadingStore.getState().reset(); });

  it("opens at once and closes when the task finishes", async () => {
    const p = runWithLoading("Revoking token…", async () => 7);
    expect(useLoadingStore.getState().open).toBe(true);
    expect(await p).toEqual({ ok: true, value: 7 });
    expect(useLoadingStore.getState().open).toBe(false);
  });

  it("returns the failure and closes", async () => {
    const r = await runWithLoading("Saving…", async () => { throw new Error("nope"); });
    expect(r.ok).toBe(false);
    expect(useLoadingStore.getState().open).toBe(false);
  });

  it("turns slow after the threshold and Cancel aborts", async () => {
    let signal!: AbortSignal;
    const p = runWithLoading("Saving…", (s) => { signal = s; return new Promise(() => {}); }, undefined, 8000);
    await vi.advanceTimersByTimeAsync(8000);
    expect(useLoadingStore.getState().slow).toBe(true);
    useLoadingStore.getState().cancelAction?.();
    expect(signal.aborted).toBe(true);
    expect(useLoadingStore.getState().cancelled).toBe(true);
    await vi.advanceTimersByTimeAsync(1200);
    expect(await p).toMatchObject({ ok: false, cancelled: true });
    expect(useLoadingStore.getState().open).toBe(false);
  });

  it("does not turn slow when the task is fast", async () => {
    const p = runWithLoading("Saving…", async () => 1, undefined, 8000);
    await p;
    await vi.advanceTimersByTimeAsync(9000);
    expect(useLoadingStore.getState().slow).toBe(false);
  });
});
