import { memo, useEffect, useState, type FC } from "react";
import { WModal, WConfirmModal, WOnceSecretModal } from "@/components/common/modal";
import { WField, WInput, WRadioCard } from "@/components/common/input";
import { WFormAlert } from "@/components/common/feedback";
import { WButton } from "@/components/common/button";
import { AppIcons } from "~/constants/app-icons";
import { ROLE_INFO } from "~/constants/app-options";
import type { AddAdminState } from "~/hooks/admins/use-admins";
import type { AdminRole } from "~/models/auth/auth.model";

interface Props {
  state: AddAdminState | null;
  onClose: () => void; onNext: (name: string, email: string, role: AdminRole) => void; onBack: () => void;
  onConfirm: (ownerPasscode: string) => void; onCopy: () => void; onSend: () => void;
}

export const AddAdminModal: FC<Props> = memo(({ state, onClose, onNext, onBack, onConfirm, onCopy, onSend }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("admin");
  const [passcode, setPasscode] = useState("");
  const step = state?.step;
  const error = state?.error ?? null;

  useEffect(() => { if (state === null) { setName(""); setEmail(""); setRole("admin"); setPasscode(""); } }, [state]);
  // A wrong passcode empties the field
  useEffect(() => { if (step === 2 && error) setPasscode(""); }, [step, error]);

  return (
    <>
      <WModal open={step === 1} onClose={onClose} title="Add admin" description="They get their own admin passcode." showClose width={460}>
        <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); onNext(name, email, role); }}>
          <WField label="Full name"><WInput value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></WField>
          <WField label="Email" hint="Required. They sign in to Passmoji Admin with this email."><WInput type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" /></WField>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 text-[14px] font-medium">Role</legend>
            {(["admin", "owner"] as const).map((r) => (
              <WRadioCard key={r} name="admin-role" title={ROLE_INFO[r].name} description={ROLE_INFO[r].short} checked={role === r} onChange={() => setRole(r)} />
            ))}
          </fieldset>
          {error && <WFormAlert tone="danger">{error}</WFormAlert>}
          <div className="flex flex-wrap justify-end gap-2">
            <WButton variant="secondary" onClick={onClose}>Cancel</WButton>
            <WButton type="submit">Continue</WButton>
          </div>
        </form>
      </WModal>

      <WConfirmModal
        open={step === 2} mark="admin-shield" width={460} title={`Make ${state?.name.trim() ?? ""} ${ROLE_INFO[state?.role ?? "admin"].article}?`}
        body={`${state?.email.trim() ?? ""} · ${ROLE_INFO[state?.role ?? "admin"].short}`} cancelLabel="Back" confirmLabel="Add admin"
        onCancel={onBack} onConfirm={() => onConfirm(passcode)}
      >
        <WField label="Your passcode" hint="Only the owner can change who has admin access.">
          <WInput type="password" value={passcode} onChange={(e) => setPasscode(e.target.value)} autoComplete="current-password" spellCheck={false} className="text-[18px]" />
        </WField>
        {error && <WFormAlert tone="danger">{error}</WFormAlert>}
      </WConfirmModal>

      <WOnceSecretModal
        open={step === 3} title={`Admin passcode for ${state?.name.trim() ?? ""}`}
        description={state ? `${state.email.trim()} · ${ROLE_INFO[state.role].name}` : undefined}
        emojis={state?.created?.passcode}
        onlyTime={`This is the only time the full passcode is shown. They sign in with ${state?.email.trim() ?? ""} and this passcode.`}
        copyLabel="Copy passcode" onCopy={onCopy} primaryLabel="Send by email" primaryIcon={<AppIcons.EMAIL size={16} aria-hidden="true" />}
        primaryPending={state?.sending} onPrimary={onSend} onClose={onClose} error={error ?? undefined}
      />
    </>
  );
});
