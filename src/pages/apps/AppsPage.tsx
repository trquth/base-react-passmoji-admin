import { memo, type FC } from "react";
import { AppStyles } from "~/constants/app-styles";
import { AppIcons } from "~/constants/app-icons";
import { WPageHeader } from "@/components/common/page";
import { WButton } from "@/components/common/button";
import { WSkeleton, WErrorBanner, WEmptyState } from "@/components/common/feedback";
import { WConfirmModal, WOnceSecretModal } from "@/components/common/modal";
import { ConnectedIllustration } from "~/components/brand/SpotIllustrations";
import { useApps } from "~/hooks/apps/use-apps";
import { useAppActions } from "~/hooks/apps/use-app-actions";
import { AppCard } from "./AppCard";
import { AddAppModal } from "./AddAppModal";

export const AppsPage: FC = memo(() => {
  const { apps, summary, loading, error, reload } = useApps();
  const a = useAppActions(reload);
  const c = a.confirm;

  return (
    <div className={AppStyles.PAGE}>
      <WPageHeader
        title="Supported apps" description="Apps that let people sign in with Passmoji. Turn sign-in on or off, manage keys and redirect addresses."
        action={<WButton icon={<AppIcons.ADD size={18} aria-hidden="true" />} onClick={a.openAdd}>Add app</WButton>}
      />
      {error ? (
        <WErrorBanner message={(error as { message?: string }).message ?? "Something went wrong."} onRetry={reload} />
      ) : loading ? (
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(340px,1fr))]">{[0, 1, 2].map((i) => <WSkeleton key={i} className="h-72 rounded-[14px]" />)}</div>
      ) : apps.length === 0 ? (
        <div className={AppStyles.CARD}>
          <WEmptyState illustration={<ConnectedIllustration />} title="No apps yet" body="Add your first app to let people sign in to it with a Passmoji code." action={<WButton onClick={a.openAdd}>Add app</WButton>} />
        </div>
      ) : (
        <>
          <p className="text-[14px] text-(--color-w-ink-soft)">{summary}</p>
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(340px,1fr))]">
            {apps.map((app) => (
              <AppCard key={app.id} app={app} onToggle={a.toggle} onCopyId={a.copyClientId} onRotate={a.askRotate} onRemove={a.askRemove} />
            ))}
          </div>
        </>
      )}

      <AddAppModal open={a.addOpen} error={a.addError} onClearError={() => a.setAddError(null)} onCancel={a.closeAdd} onSubmit={a.addApp} />

      <WOnceSecretModal
        open={!!a.secret} title={a.secret?.title ?? ""} description={a.secret ? `${a.secret.name} · ${a.secret.clientId}` : undefined}
        secretText={a.secret?.secret} secretLabel="Client secret" onlyTime={a.secret?.note ?? ""} onlyTimeAsNote
        copyLabel="Copy secret" onCopy={a.copySecret} primaryLabel="I saved it" onPrimary={a.closeSecret} closable onClose={a.closeSecret}
      />

      <WConfirmModal
        open={c?.kind === "rotate"} mark="warn-secret" title={`Make a new secret for ${c?.app.name ?? ""}?`}
        body={`The current secret stops working right away. Update ${c?.app.name ?? ""} with the new secret or its sign-in will fail.`}
        cancelLabel="Cancel" confirmLabel="Make new secret" onCancel={a.cancelConfirm} onConfirm={a.confirmAction}
      />
      <WConfirmModal
        open={c?.kind === "off"} danger mark="warn-off" title={`Turn off sign-in for ${c?.app.name ?? ""}?`}
        body={`People can't sign in to ${c?.app.name ?? ""} with Passmoji until you turn it back on. Anyone signed in now is signed out.`}
        cancelLabel="Keep on" confirmLabel="Turn off" onCancel={a.cancelConfirm} onConfirm={a.confirmAction}
      />
      <WConfirmModal
        open={c?.kind === "remove"} danger mark="warn-remove" title={`Remove ${c?.app.name ?? ""}?`}
        body="The app loses its client ID and secret, and nobody can sign in to it with Passmoji. Users and their tokens are kept. This can't be undone."
        cancelLabel="Keep app" confirmLabel="Remove app" onCancel={a.cancelConfirm} onConfirm={a.confirmAction}
      />
    </div>
  );
});
