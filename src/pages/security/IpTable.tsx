import { memo, type FC } from "react";
import { WTable, type TableColumn } from "@/components/common/table";
import { WBadge, WLetterChip } from "@/components/common/badge";
import { WButton } from "@/components/common/button";
import { cn } from "~/components/common/shadcn";
import type { useIps } from "~/hooks/security/use-ips";
import type { IpActionKind, IpModel } from "~/models/security/ip.model";


const COLUMNS: TableColumn[] = [
  { key: "ip", header: "IP address" }, { key: "failed", header: "Failed" }, { key: "last", header: "Last attempt" },
  { key: "apps", header: "Apps tried" }, { key: "status", header: "Status" }, { key: "actions", header: "Actions", align: "right" },
];
export const IP_COLUMNS = COLUMNS;

type Row = ReturnType<typeof useIps>["rows"][number];

export const IpTable: FC<{ rows: Row[]; onAction: (ip: IpModel, kind: IpActionKind) => void }> = memo(({ rows, onAction }) => (
  <WTable columns={COLUMNS} minWidth={980} caption="IP addresses">
    {rows.map(({ ip, status, last, actions }) => (
      <tr key={ip.ip} className="border-t border-(--color-w-border)">
        <td className="py-3 pl-5 pr-3">
          <div className="font-mono-app text-[14px] font-medium">{ip.ip}</div>
          {ip.note && <div className="text-[13px] text-(--color-w-muted)">{ip.note}</div>}
        </td>
        <td className={cn("px-3 py-3 font-semibold", ip.fails >= ip.limit ? "text-(--color-w-danger)" : "text-(--color-w-ink)")}>{ip.fails}</td>
        <td className="px-3 py-3 text-(--color-w-ink-soft)">{last}</td>
        <td className="px-3 py-3">
          {ip.apps.length ? (
            <div className="flex flex-wrap gap-1.5">{ip.apps.map((a) => <WLetterChip key={a} letter={a.charAt(0).toUpperCase()} name={a} showName />)}</div>
          ) : (
            <span className="text-(--color-w-muted)">—</span>
          )}
        </td>
        <td className="px-3 py-3"><WBadge tone={status.tone}>{status.label}</WBadge></td>
        <td className="py-2 pl-3 pr-5">
          <div className="flex flex-wrap justify-end gap-1.5">
            {actions.map((a) => (
              <WButton key={a.kind} variant={a.danger ? "danger-outline" : "secondary"} compact onClick={() => onAction(ip, a.kind)} aria-label={`${a.label} ${ip.ip}`}>{a.label}</WButton>
            ))}
          </div>
        </td>
      </tr>
    ))}
  </WTable>
));
