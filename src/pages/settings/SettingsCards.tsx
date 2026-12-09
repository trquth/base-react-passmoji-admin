import { memo, type FC } from "react";
import { WCard } from "@/components/common/card";
import { WField, WSelect, WCheckbox } from "@/components/common/input";
import { WButton } from "@/components/common/button";
import { AppIcons } from "~/constants/app-icons";
import { ATTEMPT_OPTIONS, BLOCK_OPTIONS, INACTIVITY_OPTIONS, LIFETIME_OPTIONS, WINDOW_OPTIONS } from "~/constants/app-options";
import type { useSettings } from "~/hooks/settings/use-settings";
import type { AutoBlockModel, Inactivity } from "~/models/settings/settings.model";
import type { TokenLifetime } from "~/models/users/user.model";

type Vm = ReturnType<typeof useSettings>;
const GRID = "grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]";

export const TokenSettingsCard: FC<{ vm: Vm }> = memo(({ vm }) => (
  <WCard id="tokens" title="Tokens" description="Applies to tokens generated from now on." onSave={vm.saveTokens} saveDisabled={!vm.tokensDirty} saving={vm.saving === "tokens"}>
    <div className={GRID}>
      <WField label="Token lifetime" hint="A token stops working this long after it is generated.">
        <WSelect value={vm.lifetime} onChange={(e) => vm.setLifetime(e.target.value as TokenLifetime)} options={LIFETIME_OPTIONS} />
      </WField>
      <div className="flex flex-col gap-1.5 text-[14px]">
        <span className="font-medium">Token format</span>
        <span className="flex min-h-11 items-center rounded-[10px] bg-(--color-w-ground) px-3 text-(--color-w-ink-soft)">20 emojis from a set of 30</span>
        <span className="text-[13px] text-(--color-w-muted)">Fixed, so every app can read it.</span>
      </div>
    </div>
  </WCard>
));

export const AutoBlockCard: FC<{ vm: Vm }> = memo(({ vm }) => {
  const set = (patch: Partial<AutoBlockModel>) => vm.setRules({ ...vm.rules, ...patch });
  return (
    <WCard id="security" title="Auto-block rules" description="Trusted IPs are never blocked. Changes apply to new failed attempts." onSave={vm.saveRules} saveDisabled={!vm.rulesDirty} saving={vm.saving === "rules"}>
      <div className={GRID}>
        <WField label="Block after"><WSelect value={String(vm.rules.attempts)} onChange={(e) => set({ attempts: Number(e.target.value) as AutoBlockModel["attempts"] })} options={ATTEMPT_OPTIONS} /></WField>
        <WField label="Counted within"><WSelect value={String(vm.rules.window)} onChange={(e) => set({ window: Number(e.target.value) as AutoBlockModel["window"] })} options={WINDOW_OPTIONS} /></WField>
        <WField label="Block for"><WSelect value={String(vm.rules.block)} onChange={(e) => set({ block: Number(e.target.value) as AutoBlockModel["block"] })} options={BLOCK_OPTIONS} /></WField>
      </div>
      <WCheckbox label="Double the block time each time the same IP is blocked again" checked={vm.rules.escalate} onChange={(e) => set({ escalate: e.target.checked })} />
    </WCard>
  );
});

export const AdminAccountCard: FC<{ vm: Vm; onNewPasscode: () => void }> = memo(({ vm, onNewPasscode }) => (
  <WCard id="admin" title="Admin account" description="Only affects your own sign-in to Passmoji Admin." onSave={vm.saveSession} saveDisabled={!vm.sessionDirty} saving={vm.saving === "session"}>
    <div className={`${GRID} items-start`}>
      <WField label="Sign out after inactivity"><WSelect value={vm.inactivity} onChange={(e) => vm.setInactivity(e.target.value as Inactivity)} options={INACTIVITY_OPTIONS} /></WField>
      <div className="flex flex-col gap-1.5 text-[14px]">
        <span className="font-medium">Admin passcode</span>
        <WButton variant="secondary" icon={<AppIcons.GENERATE size={16} aria-hidden="true" />} onClick={onNewPasscode}>Make a new admin passcode</WButton>
        <span className="text-[13px] text-(--color-w-muted)">Your current passcode stops working once you make a new one.</span>
      </div>
    </div>
  </WCard>
));
