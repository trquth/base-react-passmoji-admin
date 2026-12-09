import { useAuthStore } from "~/stores/auth/auth.store";

export function useSignedIn() {
  const signedIn = useAuthStore((s) => s.signedIn);
  const byAdmin = useAuthStore((s) => s.byAdmin);
  return { signedIn, byAdmin };
}
