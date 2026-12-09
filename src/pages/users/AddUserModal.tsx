import { memo, useEffect, useState, type FC } from "react";
import { WModal } from "@/components/common/modal";
import { WField, WInput, WCheckbox } from "@/components/common/input";
import { WFormAlert } from "@/components/common/feedback";
import { WButton } from "@/components/common/button";
import type { AppOptionModel } from "~/models/apps/app.model";

export const AddUserModal: FC<{
  open: boolean; apps: AppOptionModel[]; error: string | null; onClearError: () => void;
  onCancel: () => void; onSubmit: (v: { name: string; email: string; appIds: string[]; sendToken: boolean }) => void;
}> = memo(({ open, apps, error, onClearError, onCancel, onSubmit }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [sendToken, setSendToken] = useState(true);

  // Every app starts checked
  useEffect(() => {
    if (open) {
      setName("");
      setEmail("");
      setSendToken(true);
      setChosen(new Set(apps.map((a) => a.id)));
    }
  }, [open, apps]);

  const toggle = (id: string) => {
    onClearError();
    setChosen((c) => {
      const n = new Set(c);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  return (
    <WModal open={open} onClose={onCancel} title="Add user" showClose width={460}>
      <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); onSubmit({ name, email, appIds: [...chosen], sendToken }); }}>
        <WField label="Full name">
          <WInput value={name} onChange={(e) => { setName(e.target.value); onClearError(); }} autoComplete="off" />
        </WField>
        <WField label="Email" hint="Required. They sign in with this email plus their passcode.">
          <WInput type="email" value={email} onChange={(e) => { setEmail(e.target.value); onClearError(); }} autoComplete="off" />
        </WField>
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-[14px] font-medium">Apps they can sign in to</legend>
          {apps.map((a) => (
            <WCheckbox key={a.id} label={a.name} checked={chosen.has(a.id)} onChange={() => toggle(a.id)} />
          ))}
        </fieldset>
        <div className="rounded-[10px] bg-(--color-w-ground) px-3 py-1">
          <WCheckbox label="Generate a token now" checked={sendToken} onChange={(e) => setSendToken(e.target.checked)} />
        </div>
        {error && <WFormAlert>{error}</WFormAlert>}
        <div className="flex flex-wrap justify-end gap-2">
          <WButton variant="secondary" onClick={onCancel}>Cancel</WButton>
          <WButton type="submit">Add user</WButton>
        </div>
      </form>
    </WModal>
  );
});
