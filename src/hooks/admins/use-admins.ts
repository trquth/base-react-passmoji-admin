import { useCallback, useState } from "react";
import { adminService } from "~/container/app.singleton";
import { useAsyncData } from "~/hooks/common/use-async-data";
import { runWithLoading } from "~/hooks/common/use-loading-gate";
import { errorCode, errorMessage } from "~/utils/api-error.util";
import { isApiError } from "~/api/core/api-base";
import { showToast } from "@/components/common/toast";
import { AdminService } from "~/services/admins/admin.service";
import { LoginViewUtil } from "~/utils/login-view.util";
import type { AdminRole } from "~/models/auth/auth.model";
import type { AdminAccountModel } from "~/models/admins/admin-account.model";

export interface AddAdminState {
  step: 1 | 2 | 3;
  name: string; email: string; role: AdminRole;
  error: string | null;
  /** Step 3: the new admin's passcode, shown once */
  created?: { id: string; passcode: string[] };
  sending: boolean;
}

/** An error with the attempts left when the API says so ("That passcode is not right. 2 attempts left.") */
function withAttempts(e: unknown): string {
  const base = errorMessage(e);
  return isApiError(e) && e.code === "INVALID_CREDENTIALS" && e.attemptsLeft !== undefined ? `${base} ${LoginViewUtil.attemptsText(e.attemptsLeft)}.` : base;
}

export function useAdmins() {
  const list = useAsyncData("Admins", () => adminService.list(), []);
  const admins = list.data ?? [];
  const [add, setAdd] = useState<AddAdminState | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{ admin: AdminAccountModel; error: string | null } | null>(null);

  const openAdd = useCallback(() => setAdd({ step: 1, name: "", email: "", role: "admin", error: null, sending: false }), []);
  const closeAdd = useCallback(() => setAdd(null), []);
  const patchAdd = useCallback((p: Partial<AddAdminState>) => setAdd((a) => (a ? { ...a, ...p } : a)), []);

  const next = useCallback((name: string, email: string, role: AdminRole) => {
    const problem = AdminService.validateNewAdmin({ name, email }, admins);
    if (problem) return patchAdd({ name, email, role, error: problem });
    patchAdd({ name, email, role, error: null, step: 2 });
  }, [admins, patchAdd]);

  const back = useCallback(() => patchAdd({ step: 1, error: null }), [patchAdd]);

  const confirmAdd = useCallback(async (ownerPasscode: string) => {
    if (!add) return;
    if (!ownerPasscode.trim()) return patchAdd({ error: "Enter your passcode to continue." });
    patchAdd({ error: null });
    const r = await runWithLoading("Adding admin…", (signal) => adminService.add({ name: add.name, email: add.email, role: add.role, ownerPasscode: ownerPasscode.trim() }, signal));
    if (!r.ok) {
      // A taken email goes back to the details; anything else stays on the passcode step
      if (errorCode(r.error) === "EMAIL_TAKEN") return patchAdd({ step: 1, error: errorMessage(r.error) });
      return patchAdd({ error: withAttempts(r.error) });
    }
    patchAdd({ step: 3, error: null, created: { id: r.value.admin.id, passcode: r.value.passcode } });
    list.reload();
  }, [add, list, patchAdd]);

  const copyPasscode = useCallback(async () => {
    if (!add?.created) return;
    try {
      await navigator.clipboard.writeText(add.created.passcode.join(""));
      showToast("Passcode copied.");
    } catch {
      showToast("Could not copy. Select the passcode manually.", "error");
    }
  }, [add]);

  const sendPasscode = useCallback(async () => {
    if (!add?.created) return;
    patchAdd({ sending: true, error: null });
    const email = add.email.trim();
    const r = await runWithLoading("Sending passcode…", (signal) => adminService.sendPasscode(add.created!.id, signal));
    if (!r.ok) return patchAdd({ sending: false, error: errorMessage(r.error) });
    setAdd(null);
    showToast(`Passcode sent to ${email}.`);
  }, [add, patchAdd]);

  const askRemove = useCallback((admin: AdminAccountModel) => setRemoveTarget({ admin, error: null }), []);
  const cancelRemove = useCallback(() => setRemoveTarget(null), []);
  const confirmRemove = useCallback(async (ownerPasscode: string) => {
    if (!removeTarget) return;
    if (!ownerPasscode.trim()) return setRemoveTarget({ ...removeTarget, error: "Enter your passcode to continue." });
    const { admin } = removeTarget;
    const r = await runWithLoading("Removing admin…", (signal) => adminService.remove(admin.id, ownerPasscode.trim(), signal));
    if (!r.ok) {
      setRemoveTarget({ admin, error: withAttempts(r.error) });
      if (errorCode(r.error) === "ADMIN_NOT_FOUND") list.reload();
      return;
    }
    setRemoveTarget(null);
    showToast(`${admin.name} is no longer an admin.`);
    list.reload();
  }, [removeTarget, list]);

  return { admins, loading: list.loading && !list.data, error: list.error, reload: list.reload, add, openAdd, closeAdd, next, back, confirmAdd, copyPasscode, sendPasscode, removeTarget, askRemove, cancelRemove, confirmRemove };
}
