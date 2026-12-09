import { create } from "zustand";
import type { AdminModel } from "~/models/auth/auth.model";

const initialState: {
  /** A session exists on this device */
  signedIn: boolean;
  /** The admin from GET /admin/me or the sign-in answer; memory only */
  admin: AdminModel | null;
  /** Shown once as a toast on the sign-in page (signed out by the API, or by the admin) */
  notice: string | null;
  /** A call answered 403 ADMIN_ROLE_REQUIRED: the page shows the "can't open" state */
  roleBlocked: boolean;
  /** The admin chose to sign out: the sign-in page does not send them back to the page they left */
  byAdmin: boolean;
} = { signedIn: false, admin: null, notice: null, roleBlocked: false, byAdmin: false };

type AuthState = typeof initialState & {
  start: (admin: AdminModel | null) => void;
  setAdmin: (admin: AdminModel | null) => void;
  end: (notice: string | null, byAdmin?: boolean) => void;
  clearNotice: () => void;
  setRoleBlocked: (v: boolean) => void;
  reset: () => void;
};

export const useAuthStore = create<AuthState>()((set) => ({
  ...initialState,
  start: (admin) => set({ signedIn: true, admin, roleBlocked: false }),
  setAdmin: (admin) => set({ admin }),
  end: (notice, byAdmin = false) => set({ signedIn: false, admin: null, notice, roleBlocked: false, byAdmin }),
  clearNotice: () => set({ notice: null }),
  setRoleBlocked: (roleBlocked) => set({ roleBlocked }),
  reset: () => set(initialState),
}));
