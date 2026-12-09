import { memo, useEffect, useState, type FC } from "react";
import { WConfirmModal } from "@/components/common/modal";
import { WField, WInput } from "@/components/common/input";
import { WFormAlert } from "@/components/common/feedback";
import type { AdminAccountModel } from "~/models/admins/admin-account.model";

export const RemoveAdminModal: FC<{ target: { admin: AdminAccountModel; error: string | null } | null; onCancel: () => void; onConfirm: (ownerPasscode: string) => void }> = memo(({ target, onCancel, onConfirm }) => {
  const [passcode, setPasscode] = useState("");
  useEffect(() => { setPasscode(""); }, [target?.admin.id, target?.error]);
  return (
    <WConfirmModal
      open={!!target} danger mark="admin-remove" width={460} title={`Remove ${target?.admin.name ?? ""} as admin?`}
      body="They’re signed out of Passmoji Admin right away and their admin passcode stops working. If they also use your apps as a user, that account and its tokens keep working."
      cancelLabel="Keep admin" confirmLabel="Remove admin" onCancel={onCancel} onConfirm={() => onConfirm(passcode)}
    >
      <WField label="Your passcode" hint="Only the owner can change who has admin access.">
        <WInput type="password" value={passcode} onChange={(e) => setPasscode(e.target.value)} autoComplete="current-password" spellCheck={false} className="text-[18px]" />
      </WField>
      {target?.error && <WFormAlert tone="danger">{target.error}</WFormAlert>}
    </WConfirmModal>
  );
});
