import { memo, useEffect, useState, type FC } from "react";
import { WModal } from "@/components/common/modal";
import { WField, WInput, WCheckbox, WChoiceGroup } from "@/components/common/input";
import { WFormAlert } from "@/components/common/feedback";
import { WButton } from "@/components/common/button";
import { scopeLabel } from "~/utils/app-view.util";
import type { AppPlatform, AppScope, NewAppInput } from "~/models/apps/app.model";

const PLATFORMS: AppPlatform[] = ["macOS app", "Web", "iOS", "Android"];
const SCOPES: AppScope[] = ["profile", "email"];

export const AddAppModal: FC<{ open: boolean; error: string | null; onClearError: () => void; onCancel: () => void; onSubmit: (v: NewAppInput) => void }> = memo(({ open, error, onClearError, onCancel, onSubmit }) => {
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState<AppPlatform>("Web");
  const [redirectUri, setRedirectUri] = useState("");
  const [scopes, setScopes] = useState<Set<AppScope>>(new Set(SCOPES));

  useEffect(() => {
    if (open) {
      setName("");
      setPlatform("Web");
      setRedirectUri("");
      setScopes(new Set(SCOPES));
    }
  }, [open]);

  const toggleScope = (s: AppScope) => {
    onClearError();
    setScopes((c) => {
      const n = new Set(c);
      if (n.has(s)) n.delete(s);
      else n.add(s);
      return n;
    });
  };

  return (
    <WModal open={open} onClose={onCancel} title="Add app" showClose width={480}>
      <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); onSubmit({ name, platform, redirectUri, scopes: SCOPES.filter((s) => scopes.has(s)) }); }}>
        <WField label="App name"><WInput value={name} onChange={(e) => { setName(e.target.value); onClearError(); }} autoComplete="off" /></WField>
        <div className="flex flex-col gap-1.5">
          <span className="text-[14px] font-medium" id="platform-l">Platform</span>
          <WChoiceGroup label="Platform" options={PLATFORMS.map((p) => ({ value: p, label: p, pressed: platform === p }))} onToggle={(v) => setPlatform(v as AppPlatform)} />
        </div>
        <WField label="Redirect address" hint="Where Passmoji sends people after they sign in. Use https:// or your app's own scheme, like dicto://">
          <WInput mono value={redirectUri} onChange={(e) => { setRedirectUri(e.target.value); onClearError(); }} placeholder="https://your-app.com/auth/callback" autoComplete="off" spellCheck={false} />
        </WField>
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-[14px] font-medium">The app can read</legend>
          {SCOPES.map((s) => (
            <WCheckbox key={s} label={scopeLabel(s)} checked={scopes.has(s)} onChange={() => toggleScope(s)} />
          ))}
        </fieldset>
        {error && <WFormAlert>{error}</WFormAlert>}
        <div className="flex flex-wrap justify-end gap-2">
          <WButton variant="secondary" onClick={onCancel}>Cancel</WButton>
          <WButton type="submit">Add app</WButton>
        </div>
      </form>
    </WModal>
  );
});
