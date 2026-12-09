import { useCallback, useState } from "react";
import { ipService } from "~/container/app.singleton";
import { runWithLoading } from "~/hooks/common/use-loading-gate";
import { errorCode, errorMessage } from "~/utils/api-error.util";
import { showToast } from "@/components/common/toast";
import { IpService } from "~/services/security/ip.service";
import type { IpActionKind, IpModel } from "~/models/security/ip.model";

export function useIpActions(reload: () => void) {
  const [trustOpen, setTrustOpen] = useState(false);
  const [trustError, setTrustError] = useState<string | null>(null);
  const [blockTarget, setBlockTarget] = useState<IpModel | null>(null);

  const fail = useCallback((e: unknown) => {
    showToast(errorMessage(e), "error");
    if (errorCode(e) === "NOT_FOUND") reload();
  }, [reload]);

  const openTrust = useCallback(() => { setTrustError(null); setTrustOpen(true); }, []);
  const closeTrust = useCallback(() => setTrustOpen(false), []);

  const trust = useCallback(async (ip: string, note: string) => {
    const problem = IpService.validateIp(ip);
    if (problem) return setTrustError(problem);
    const r = await runWithLoading("Trusting IP…", (signal) => ipService.trust(ip, note, signal));
    if (!r.ok) return setTrustError(errorMessage(r.error));
    setTrustOpen(false);
    showToast(`${ip.trim()} is now trusted.`);
    reload();
  }, [reload]);

  const run = useCallback(async (ip: IpModel, kind: IpActionKind) => {
    if (kind === "block" || kind === "block-permanent") return setBlockTarget(ip);
    const plan = {
      trust: ["Trusting IP…", (s: AbortSignal) => ipService.trust(ip.ip, "", s), `${ip.ip} is now trusted.`],
      unblock: ["Unblocking IP…", (s: AbortSignal) => ipService.unblock(ip.ip, s), `${ip.ip} unblocked. Its failed attempts were reset.`],
      untrust: ["Removing trust…", (s: AbortSignal) => ipService.untrust(ip.ip, s), `${ip.ip} is no longer trusted.`],
    }[kind] as [string, (s: AbortSignal) => Promise<void>, string];
    const r = await runWithLoading(plan[0], plan[1]);
    if (!r.ok) fail(r.error);
    else showToast(plan[2]);
    reload();
  }, [fail, reload]);

  const cancelBlock = useCallback(() => setBlockTarget(null), []);
  const confirmBlock = useCallback(async () => {
    if (!blockTarget) return;
    const ip = blockTarget.ip;
    setBlockTarget(null);
    const r = await runWithLoading("Blocking IP…", (signal) => ipService.block(ip, signal));
    if (!r.ok) fail(r.error);
    else showToast(`${ip} is blocked permanently.`);
    reload();
  }, [blockTarget, fail, reload]);

  return { trustOpen, trustError, setTrustError, openTrust, closeTrust, trust, run, blockTarget, cancelBlock, confirmBlock };
}
