import { memo, useEffect, type FC } from "react";
import { useLocation } from "react-router";
import { AppStyles } from "~/constants/app-styles";
import { WPageHeader } from "@/components/common/page";
import { WSkeleton, WErrorBanner } from "@/components/common/feedback";
import { WConfirmModal, WOnceSecretModal } from "@/components/common/modal";
import { useSettings } from "~/hooks/settings/use-settings";
import { useAdminPasscode } from "~/hooks/settings/use-admin-passcode";
import { useAdmins } from "~/hooks/admins/use-admins";
import { TokenSettingsCard, AutoBlockCard, AdminAccountCard } from "./SettingsCards";
import { AdminsCard } from "./AdminsCard";
import { AddAdminModal } from "./AddAdminModal";
import { RemoveAdminModal } from "./RemoveAdminModal";

export const SettingsPage: FC = memo(() => {
  const s = useSettings();
  const p = useAdminPasscode();
  const ad = useAdmins();
  const { hash } = useLocation();

  // "Edit rules" on Security opens this page at #security
  useEffect(() => {
    if (!hash || s.loading) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [hash, s.loading]);

  return (
    <div className={AppStyles.PAGE_NARROW}>
      <WPageHeader title="Settings" description="How tokens, auto-blocking and admin sign-in work, and who can open Passmoji Admin. Each section saves on its own." />
      {s.error ? (
        <WErrorBanner message={(s.error as { message?: string }).message ?? "Something went wrong."} onRetry={s.reload} />
      ) : s.loading ? (
        <>{[0, 1, 2].map((i) => <WSkeleton key={i} className="h-44 rounded-[14px]" />)}</>
      ) : (
        <>
          <TokenSettingsCard vm={s} />
          <AutoBlockCard vm={s} />
          <AdminAccountCard vm={s} onNewPasscode={p.ask} />
        </>
      )}
      <AdminsCard admins={ad.admins} loading={ad.loading} error={ad.error} onRetry={ad.reload} onAdd={ad.openAdd} onRemove={ad.askRemove} />

      <WConfirmModal
        open={p.confirming} alert mark="admin-shield" title="Make a new admin passcode?"
        body="Your current passcode stops working right away. You stay signed in on this device, but every other device is signed out."
        cancelLabel="Cancel" confirmLabel="Make new passcode" onCancel={p.cancel} onConfirm={p.make}
      />
      <WOnceSecretModal
        open={!!p.passcode} title="Your new admin passcode" description="Save it somewhere safe before you close this." emojis={p.passcode ?? undefined}
        onlyTime="This is the only time the full passcode is shown." copyLabel="Copy passcode" onCopy={p.copy} primaryLabel="I’ve saved it" onPrimary={p.close}
      />
      <AddAdminModal state={ad.add} onClose={ad.closeAdd} onNext={ad.next} onBack={ad.back} onConfirm={ad.confirmAdd} onCopy={ad.copyPasscode} onSend={ad.sendPasscode} />
      <RemoveAdminModal target={ad.removeTarget} onCancel={ad.cancelRemove} onConfirm={ad.confirmRemove} />
    </div>
  );
});
