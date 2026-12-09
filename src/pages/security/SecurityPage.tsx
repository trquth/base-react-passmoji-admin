import { memo, type FC } from "react";
import { Link } from "react-router";
import { AppStyles } from "~/constants/app-styles";
import { AppIcons } from "~/constants/app-icons";
import { PagePaths } from "~/constants/app-constants";
import { WPageHeader, WInfoBanner } from "@/components/common/page";
import { WButton } from "@/components/common/button";
import { WSearch } from "@/components/common/input";
import { WSegmented } from "@/components/common/segmented";
import { WSkeletonRows, WErrorBanner, WEmptyState } from "@/components/common/feedback";
import { WTable } from "@/components/common/table";
import { WConfirmModal } from "@/components/common/modal";
import { ShieldCheckIllustration } from "~/components/brand/SpotIllustrations";
import { useIps } from "~/hooks/security/use-ips";
import { useIpActions } from "~/hooks/security/use-ip-actions";
import { IpTable, IP_COLUMNS } from "./IpTable";
import { TrustIpModal } from "./TrustIpModal";
import type { IpFilter } from "~/models/security/ip.model";

export const SecurityPage: FC = memo(() => {
  const s = useIps();
  const a = useIpActions(s.reload);
  const c = s.counts;
  const empty = !s.loading && !s.error && s.rows.length === 0;

  return (
    <div className={AppStyles.PAGE}>
      <WPageHeader
        title="Security" description="IP addresses with failed sign-ins. Passmoji blocks them automatically; you can unblock, block for good, or trust an address."
        action={<WButton icon={<AppIcons.ADD size={18} aria-hidden="true" />} onClick={a.openTrust}>Trust an IP</WButton>}
      />
      {s.rules && (
        <WInfoBanner action={<Link to={`${PagePaths.SETTINGS}#security`} className="inline-flex min-h-11 items-center font-semibold">Edit rules</Link>}>{s.rules}</WInfoBanner>
      )}
      <section aria-labelledby="ip-h" className={`${AppStyles.CARD} flex flex-col`}>
        <h2 id="ip-h" className="sr-only">IP addresses</h2>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--color-w-border) px-5 py-4">
          <WSearch label="Search IP" placeholder="Search IP address" value={s.query} onChange={s.setQuery} />
          <WSegmented
            label="Filter by status" value={s.filter} onChange={(v) => s.setFilter(v as IpFilter)}
            options={[
              { value: "all", label: "All", count: c?.all ?? 0, tone: "accent" },
              { value: "blocked", label: "Blocked", count: c?.blocked ?? 0, tone: "danger" },
              { value: "watch", label: "Watching", count: c?.watch ?? 0, tone: "warning" },
              { value: "trusted", label: "Trusted", count: c?.trusted ?? 0, tone: "success" },
            ]}
          />
        </div>
        {s.error ? (
          <div className="p-5"><WErrorBanner message={(s.error as { message?: string }).message ?? "Something went wrong."} onRetry={s.reload} /></div>
        ) : s.loading ? (
          <WTable columns={IP_COLUMNS} minWidth={980}><WSkeletonRows columns={6} /></WTable>
        ) : empty ? (
          s.anyIps || s.query.trim() || s.filter !== "all" ? (
            <WEmptyState illustration={<ShieldCheckIllustration />} title="No IPs match" body="Try another IP address, or pick another filter." />
          ) : (
            <WEmptyState illustration={<ShieldCheckIllustration />} title="No failed sign-ins" body="When someone enters a wrong passcode, their IP address shows up here." />
          )
        ) : (
          <IpTable rows={s.rows} onAction={a.run} />
        )}
      </section>

      <TrustIpModal open={a.trustOpen} error={a.trustError} onClearError={() => a.setTrustError(null)} onCancel={a.closeTrust} onSubmit={a.trust} />
      <WConfirmModal
        open={!!a.blockTarget} danger mark="block" title={`Block ${a.blockTarget?.ip ?? ""} permanently?`}
        body="Every sign-in from this address is refused until you unblock it. Everyone sharing this network, such as a mobile carrier or an office, is blocked too."
        cancelLabel="Cancel" confirmLabel="Block permanently" onCancel={a.cancelBlock} onConfirm={a.confirmBlock}
      />
    </div>
  );
});
