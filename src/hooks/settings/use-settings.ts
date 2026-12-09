import { useCallback, useEffect, useState } from "react";
import { settingsService } from "~/container/app.singleton";
import { useAsyncData } from "~/hooks/common/use-async-data";
import { runWithLoading } from "~/hooks/common/use-loading-gate";
import { errorMessage } from "~/utils/api-error.util";
import { showToast } from "@/components/common/toast";
import { SettingsService } from "~/services/settings/settings.service";
import type { AutoBlockModel, Inactivity } from "~/models/settings/settings.model";
import type { TokenLifetime } from "~/models/users/user.model";

/** Each card keeps its own unsaved draft and saves on its own */
export function useSettings() {
  const load = useAsyncData("Settings", () => settingsService.get(), []);
  const saved = load.data;
  const [lifetime, setLifetime] = useState<TokenLifetime>("1h");
  const [rules, setRules] = useState<AutoBlockModel>({ attempts: 5, window: 15, block: 15, escalate: true });
  const [inactivity, setInactivity] = useState<Inactivity>("30m");
  const [saving, setSaving] = useState<"tokens" | "rules" | "session" | null>(null);

  // Drafts follow the server only when it answers, so a failed save keeps what the admin typed
  useEffect(() => {
    if (!saved) return;
    setLifetime(saved.tokenLifetime);
    setRules(saved.autoBlock);
    setInactivity(saved.sessionInactivity);
  }, [saved]);

  const save = useCallback(async (which: "tokens" | "rules" | "session", title: string, task: (s: AbortSignal) => Promise<void>, done: string) => {
    setSaving(which);
    const r = await runWithLoading(title, task);
    setSaving(null);
    if (!r.ok) return showToast(errorMessage(r.error), "error");
    showToast(done);
    load.reload();
  }, [load]);

  return {
    loading: load.loading && !saved, error: load.error, reload: load.reload, saving,
    lifetime, setLifetime, rules, setRules, inactivity, setInactivity,
    tokensDirty: !!saved && lifetime !== saved.tokenLifetime,
    rulesDirty: !!saved && SettingsService.autoBlockDirty(rules, saved.autoBlock),
    sessionDirty: !!saved && inactivity !== saved.sessionInactivity,
    saveTokens: () => save("tokens", "Saving token settings…", (s) => settingsService.saveTokens(lifetime, s), "Token settings saved."),
    saveRules: () => save("rules", "Saving rules…", (s) => settingsService.saveAutoBlock(rules, s), "Auto-block rules saved."),
    saveSession: () => save("session", "Saving settings…", (s) => settingsService.saveSession(inactivity, s), "Admin account settings saved."),
  };
}
