import { memo, type FC } from "react";
import { AppStyles } from "~/constants/app-styles";
import { AppIcons } from "~/constants/app-icons";
import { WPageHeader } from "@/components/common/page";
import { WButton } from "@/components/common/button";
import { WSearch } from "@/components/common/input";
import { WSegmented } from "@/components/common/segmented";
import { WSkeletonRows, WErrorBanner, WEmptyState } from "@/components/common/feedback";
import { WTable } from "@/components/common/table";
import { WConfirmModal, WOnceSecretModal } from "@/components/common/modal";
import { NoResultsIllustration, NoUsersIllustration } from "~/components/brand/SpotIllustrations";
import { useUsers } from "~/hooks/users/use-users";
import { useUserActions } from "~/hooks/users/use-user-actions";
import { UsersTable } from "./UsersTable";
import { AddUserModal } from "./AddUserModal";
import type { UserFilter } from "~/models/users/user.model";

const SKELETON_COLUMNS = ["User", "Apps", "Token", "Expires", "Status", "Actions"].map((h) => ({ key: h, header: h }));

export const UsersPage: FC = memo(() => {
  const u = useUsers();
  const a = useUserActions(u.reload, (user) => u.rows.find((r) => r.user.id === user.id)?.masked ?? "");
  const c = u.counts;
  const empty = !u.loading && !u.error && u.rows.length === 0;
  const noUsersAtAll = empty && c?.all === 0 && !u.query.trim();

  return (
    <div className={AppStyles.PAGE}>
      <WPageHeader
        title="Users" description="Add people, give them a sign-in token, and revoke a token at any time."
        action={<WButton icon={<AppIcons.ADD size={18} aria-hidden="true" />} onClick={a.openAdd}>Add user</WButton>}
      />
      <section aria-labelledby="list-h" className={`${AppStyles.CARD} flex flex-col`}>
        <h2 id="list-h" className="sr-only">User list</h2>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--color-w-border) px-5 py-4">
          <WSearch label="Search users" placeholder="Search name or email" value={u.query} onChange={u.setQuery} />
          <WSegmented
            label="Filter by token" value={u.filter} onChange={(v) => u.setFilter(v as UserFilter)}
            options={[
              { value: "all", label: "All", count: c?.all ?? 0, tone: "accent" },
              { value: "active", label: "Active token", count: c?.active ?? 0, tone: "success" },
              { value: "none", label: "No token", count: c?.none ?? 0, tone: "neutral" },
              { value: "revoked", label: "Revoked", count: c?.revoked ?? 0, tone: "danger" },
            ]}
          />
        </div>
        {u.error ? (
          <div className="p-5"><WErrorBanner message={(u.error as { message?: string }).message ?? "Something went wrong."} onRetry={u.reload} /></div>
        ) : u.loading ? (
          <WTable columns={SKELETON_COLUMNS} minWidth={900}><WSkeletonRows columns={6} /></WTable>
        ) : empty ? (
          noUsersAtAll ? (
            <WEmpty kind="none" onAdd={a.openAdd} />
          ) : (
            <WEmpty kind="match" onClear={u.clear} />
          )
        ) : (
          <UsersTable rows={u.rows} apps={u.appOptions} soonOf={(x) => x.soon} onGenerate={a.generate} onRevoke={a.askRevoke} />
        )}
      </section>

      <AddUserModal open={a.addOpen} apps={u.appOptions} error={a.addError} onClearError={() => a.setAddError(null)} onCancel={a.closeAdd} onSubmit={a.addUser} />

      <WOnceSecretModal
        open={!!a.tokenModal} title={`Token for ${a.tokenModal?.user.name ?? ""}`}
        description={a.tokenModal ? `${a.tokenModal.user.email} · expires after ${a.tokenModal.lifetime}` : undefined}
        emojis={a.tokenModal?.token} codeKind="Token" replacedNote={a.tokenModal?.replaced ? "The previous token for this user no longer works." : undefined}
        onlyTime="This is the only time the full token is shown. Send it now or copy it somewhere safe." copyLabel="Copy token" onCopy={a.copyToken}
        primaryLabel="Send by email" primaryIcon={<AppIcons.SEND size={16} aria-hidden="true" />} primaryPending={a.tokenModal?.sending} onPrimary={a.send}
        closable onClose={a.closeToken} error={a.tokenModal?.error}
      />

      <WConfirmModal
        open={!!a.revokeTarget} danger circleIcon title={`Revoke token for ${a.revokeTarget?.user.name ?? ""}?`}
        body={
          <>
            {a.revokeTarget?.masked && a.revokeTarget.masked !== "Hidden" ? <>Token <span className="text-[16px] tracking-[2px]">{a.revokeTarget.masked}</span> stops</> : <>The token stops</>} working right away.
            Anyone signed in with it is signed out of every app. You can generate a new token later.
          </>
        }
        cancelLabel="Keep token" confirmLabel="Revoke token" onCancel={a.cancelRevoke} onConfirm={a.revoke}
      />
    </div>
  );
});

const WEmpty: FC<{ kind: "none" | "match"; onAdd?: () => void; onClear?: () => void }> = ({ kind, onAdd, onClear }) =>
  kind === "none" ? (
    <WEmptyState illustration={<NoUsersIllustration />} title="No users yet" body="Add your first user to give them a sign-in token." action={<WButton onClick={onAdd}>Add user</WButton>} />
  ) : (
    <WEmptyState illustration={<NoResultsIllustration />} title="No users match" body="Try another name or email, or clear the filter." action={<WButton variant="secondary" onClick={onClear}>Clear search</WButton>} />
  );
