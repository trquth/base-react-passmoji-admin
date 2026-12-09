import { memo, type FC } from "react";
import { WTable, type TableColumn } from "@/components/common/table";
import { WAvatar } from "@/components/common/identity";
import { WBadge, WLetterChip } from "@/components/common/badge";
import { WButton } from "@/components/common/button";
import { AppIcons } from "~/constants/app-icons";
import { cn } from "~/components/common/shadcn";
import type { UserRow } from "~/hooks/users/use-users";
import type { UserModel } from "~/models/users/user.model";
import type { AppOptionModel } from "~/models/apps/app.model";

const COLUMNS: TableColumn[] = [
  { key: "user", header: "User" }, { key: "apps", header: "Apps" }, { key: "token", header: "Token" },
  { key: "expires", header: "Expires" }, { key: "status", header: "Status" }, { key: "actions", header: "Actions", align: "right" },
];

export const UsersTable: FC<{
  rows: UserRow[]; apps: AppOptionModel[]; soonOf: (u: UserModel) => boolean;
  onGenerate: (u: UserModel) => void; onRevoke: (u: UserModel) => void;
}> = memo(({ rows, apps, soonOf, onGenerate, onRevoke }) => (
  <WTable columns={COLUMNS} minWidth={900} caption="Users">
    {rows.map((r) => {
      const soon = soonOf(r.user);
      return (
        <tr key={r.user.id} className="border-t border-(--color-w-border)">
          <td className="py-3 pl-5 pr-3">
            <div className="flex items-center gap-3">
              <WAvatar name={r.user.name} size={36} />
              <div className="min-w-0">
                <div className="font-semibold">{r.user.name}</div>
                <div className="text-[13px] text-(--color-w-muted)">{r.user.email}</div>
              </div>
            </div>
          </td>
          <td className="px-3 py-3">
            <div className="flex gap-1">
              {r.user.appIds.map((id) => {
                const a = apps.find((x) => x.id === id);
                return a ? <WLetterChip key={id} letter={a.letter} name={a.name} /> : null;
              })}
            </div>
          </td>
          <td className="px-3 py-3">
            {r.masked ? <span className="whitespace-nowrap text-[18px] tracking-[2px]">{r.masked}</span> : <span className="text-(--color-w-muted)">{r.user.state === "expired" ? "Expired" : "No token yet"}</span>}
          </td>
          <td className={cn("px-3 py-3", soon ? "font-semibold text-(--color-w-warning)" : "text-(--color-w-ink-soft)")}>
            {soon && <AppIcons.ALERT_EXPIRING size={16} aria-hidden="true" className="mr-1 inline align-[-3px]" />}
            {r.expires}
          </td>
          <td className="px-3 py-3"><WBadge tone={r.status.tone}>{r.status.label}</WBadge></td>
          <td className="py-2 pl-3 pr-5">
            <div className="flex justify-end gap-1.5">
              <WButton variant="secondary" compact icon={<AppIcons.GENERATE size={16} aria-hidden="true" />} onClick={() => onGenerate(r.user)} aria-label={`${r.generateLabel} for ${r.user.name}`}>{r.generateLabel}</WButton>
              {r.canRevoke && <WButton variant="danger-outline" compact onClick={() => onRevoke(r.user)} aria-label={`Revoke token for ${r.user.name}`}>Revoke</WButton>}
            </div>
          </td>
        </tr>
      );
    })}
  </WTable>
));
