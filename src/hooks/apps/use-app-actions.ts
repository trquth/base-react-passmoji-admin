import { useCallback, useState } from "react";
import { appService } from "~/container/app.singleton";
import { runWithLoading } from "~/hooks/common/use-loading-gate";
import { errorCode, errorMessage } from "~/utils/api-error.util";
import { showToast } from "@/components/common/toast";
import { AppService } from "~/services/apps/app.service";
import type { AppModel, NewAppInput } from "~/models/apps/app.model";

/** A client secret shown once: held only in this state until the modal closes */
export interface SecretModalState { title: string; name: string; clientId: string; secret: string; note: string }

export type AppConfirm = { kind: "rotate" | "off" | "remove"; app: AppModel };

async function copy(text: string, success: string) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(success);
  } catch {
    showToast("Could not copy.", "error");
  }
}

export function useAppActions(reload: () => void) {
  const [addOpen, setAddOpen] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [secret, setSecret] = useState<SecretModalState | null>(null);
  const [confirm, setConfirm] = useState<AppConfirm | null>(null);

  const openAdd = useCallback(() => { setAddError(null); setAddOpen(true); }, []);
  const closeAdd = useCallback(() => setAddOpen(false), []);
  const closeSecret = useCallback(() => setSecret(null), []);
  const cancelConfirm = useCallback(() => setConfirm(null), []);

  // A failed row action shows as a toast; "not found" also reloads, the app is gone
  const fail = useCallback((e: unknown) => {
    showToast(errorMessage(e), "error");
    if (errorCode(e) === "NOT_FOUND") reload();
  }, [reload]);

  const addApp = useCallback(async (input: NewAppInput) => {
    const problem = AppService.validateNewApp(input);
    if (problem) return setAddError(problem);
    setAddError(null);
    const r = await runWithLoading("Adding app…", (signal) => appService.add(input, signal));
    if (!r.ok) return setAddError(errorMessage(r.error));
    setAddOpen(false);
    reload();
    const { app, secret: s } = r.value;
    setSecret({ title: "App added · save its secret", name: app.name, clientId: app.clientId, secret: s, note: "This is the only time the secret is shown. Put it in the app's server settings now." });
  }, [reload]);

  const toggle = useCallback(async (app: AppModel) => {
    if (app.enabled) return setConfirm({ kind: "off", app });
    const r = await runWithLoading("Turning on sign-in…", (signal) => appService.setEnabled(app.id, true, signal));
    if (!r.ok) fail(r.error);
    else showToast(`Sign-in turned on for ${app.name}.`);
    reload();
  }, [fail, reload]);

  const confirmAction = useCallback(async () => {
    if (!confirm) return;
    const { kind, app } = confirm;
    setConfirm(null);
    if (kind === "off") {
      const r = await runWithLoading("Turning off sign-in…", (signal) => appService.setEnabled(app.id, false, signal));
      if (!r.ok) fail(r.error);
      else showToast(`Sign-in turned off for ${app.name}.`);
    } else if (kind === "remove") {
      const r = await runWithLoading("Removing app…", (signal) => appService.remove(app.id, signal));
      if (!r.ok) fail(r.error);
      else showToast(`${app.name} removed.`);
    } else {
      const r = await runWithLoading("Making a new secret…", (signal) => appService.rotateSecret(app.id, signal));
      if (!r.ok) fail(r.error);
      else setSecret({ title: "New client secret", name: app.name, clientId: r.value.clientId, secret: r.value.secret, note: "This is the only time the secret is shown. The old secret has stopped working." });
    }
    reload();
  }, [confirm, fail, reload]);

  const copySecret = useCallback(() => { if (secret) void copy(secret.secret, "Secret copied."); }, [secret]);
  const copyClientId = useCallback((app: AppModel) => void copy(app.clientId, "Client ID copied."), []);

  return { addOpen, addError, setAddError, openAdd, closeAdd, addApp, secret, closeSecret, copySecret, copyClientId, confirm, askRotate: (app: AppModel) => setConfirm({ kind: "rotate", app }), askRemove: (app: AppModel) => setConfirm({ kind: "remove", app }), cancelConfirm, confirmAction, toggle };
}
