import { useMemo, useState } from "react";
import { ipService, settingsService } from "~/container/app.singleton";
import { useAsyncData } from "~/hooks/common/use-async-data";
import { IpService } from "~/services/security/ip.service";
import { SettingsService } from "~/services/settings/settings.service";
import type { IpFilter } from "~/models/security/ip.model";

/** The IP list: server filter and counts, client search, and the rules sentence from Settings */
export function useIps() {
  const [filter, setFilter] = useState<IpFilter>("all");
  const [query, setQuery] = useState("");
  const list = useAsyncData("Ips", () => ipService.list(filter), [filter]);
  const settings = useAsyncData("SettingsForBanner", () => settingsService.get(), []);

  const rows = useMemo(
    () =>
      (list.data?.items ?? [])
        .filter((i) => IpService.matches(i, query))
        .map((ip) => ({ ip, status: IpService.statusLook(ip), last: IpService.lastText(ip.lastAttemptAt), actions: IpService.actions(ip) })),
    [list.data, query],
  );
  const rules = settings.data ? SettingsService.rulesSentence(settings.data.autoBlock) : null;
  const anyIps = (list.data?.counts.all ?? 0) > 0;

  return { filter, setFilter, query, setQuery, rows, counts: list.data?.counts, rules, anyIps, loading: list.loading && !list.data, error: list.error, reload: list.reload };
}
