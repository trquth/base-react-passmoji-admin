import { memo, type FC } from "react";
import { WCard } from "@/components/common/card";
import { WTable } from "@/components/common/table";
import { WAvatar } from "@/components/common/identity";
import { WBadge } from "@/components/common/badge";
import { WButton } from "@/components/common/button";
import { WSkeleton, WErrorBanner } from "@/components/common/feedback";
import { AppIcons } from "~/constants/app-icons";
import { ROLE_INFO } from "~/constants/app-options";
import { lastSignInText } from "~/utils/admin-view.util";
import type { AdminAccountModel } from "~/models/admins/admin-account.model";

const COLUMNS = [{ key: "admin", header: "Admin" }, { key: "role", header: "Role" }, { key: "last", header: "Last sign-in" }, { key: "actions", header: "Actions", align: "right" as const }];

export const AdminsCard: FC<{ admins: AdminAccountModel[]; loading: boolean; error: unknown; onRetry: () => void; onAdd: () => void; onRemove: (a: AdminAccountModel) => void }> = memo(({ admins, loading, error, onRetry, onAdd, onRemove }) => (
  <WCard
    id="admins" title="Admins" description="People who can sign in to Passmoji Admin. They sign in with their email and their own admin passcode."
    action={<WButton icon={<AppIcons.ADD size={18} aria-hidden="true" />} onClick={onAdd}>Add admin</WButton>}
  >
    {error ? (
      <WErrorBanner message={(error as { message?: string }).message ?? "Something went wrong."} onRetry={onRetry} />
    ) : loading ? (
      <WSkeleton className="h-24" />
    ) : (
      <WTable bordered columns={COLUMNS} minWidth={620} caption="Admins">
        {admins.map((a) => (
          <tr key={a.id} className="border-t border-(--color-w-border)">
            <td className="py-2.5 pl-4 pr-3">
              <div className="flex items-center gap-2.5">
                <WAvatar name={a.name} tone={a.role === "owner" ? "accent" : "soft"} />
                <div>
                  <div className="font-semibold">{a.name}{a.you && <span className="font-normal text-(--color-w-muted)"> (you)</span>}</div>
                  <div className="text-[13px] text-(--color-w-muted)">{a.email}</div>
                </div>
              </div>
            </td>
            <td className="px-3 py-2.5"><WBadge tone={a.role === "owner" ? "accent-solid" : "accent"}>{ROLE_INFO[a.role].name}</WBadge></td>
            <td className="px-3 py-2.5 text-(--color-w-ink-soft)">{lastSignInText(a.lastSignInAt)}</td>
            <td className="py-1.5 pl-3 pr-4 text-right">
              {a.you ? <span className="text-[13px] text-(--color-w-muted)">Can’t remove yourself</span> : <WButton variant="danger-outline" compact aria-label={`Remove ${a.name} as admin`} onClick={() => onRemove(a)}>Remove</WButton>}
            </td>
          </tr>
        ))}
      </WTable>
    )}
    <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
      {(["owner", "admin"] as const).map((r) => (
        <div key={r} className="flex items-start gap-2.5 rounded-[10px] bg-(--color-w-ground) p-3 text-[14px]">
          <WBadge tone={r === "owner" ? "accent-solid" : "accent"} className="flex-none">{ROLE_INFO[r].name}</WBadge>
          <span className="text-(--color-w-ink-soft)">{ROLE_INFO[r].legend}</span>
        </div>
      ))}
    </div>
  </WCard>
));
