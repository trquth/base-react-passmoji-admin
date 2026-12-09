import { create } from "zustand";
import type { LoadingStepState } from "~/components/common/modal";

export interface LoadingState {
  open: boolean;
  title: string;
  message?: string;
  steps?: Array<{ label: string; state: LoadingStepState }>;
  slow: boolean;
  done: boolean;
  cancelled: boolean;
  /** Set once the modal turns slow; aborts the running request */
  cancelAction?: () => void;
}

const initialState: LoadingState = { open: false, title: "", message: undefined, steps: undefined, slow: false, done: false, cancelled: false, cancelAction: undefined };
type LoadingStore = LoadingState & { show: (s: Partial<LoadingState>) => void; reset: () => void };

/** Only the words on screen: never a secret */
export const useLoadingStore = create<LoadingStore>()((set) => ({ ...initialState, show: (s) => set({ ...s }), reset: () => set(initialState) }));
