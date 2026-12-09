import { useAuthStore } from "~/stores/auth/auth.store";
import type { AdminRole } from "~/models/auth/auth.model";

/** The signed-in admin; `role` is null until GET /admin/me has answered */
export function useCurrentAdmin() {
  const admin = useAuthStore((s) => s.admin);
  const roleBlocked = useAuthStore((s) => s.roleBlocked);
  const role: AdminRole | null = admin?.role ?? null;
  return { admin, role, isOwner: role === "owner", roleBlocked };
}
