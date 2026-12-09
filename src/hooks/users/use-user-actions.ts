import { useCallback, useState } from "react";
import { userService } from "~/container/app.singleton";
import { runWithLoading } from "~/hooks/common/use-loading-gate";
import { errorMessage as message } from "~/utils/api-error.util";
import { showToast } from "@/components/common/toast";
import { UserService } from "~/services/users/user.service";
import type { NewTokenModel, UserModel } from "~/models/users/user.model";

/** A token shown once. It lives only here, in state, and is dropped when the modal closes */
export interface TokenModalState { user: UserModel; token: string[]; lifetime: string; replaced: boolean; error?: string; sending: boolean }

async function copy(text: string, failure: string, success: string) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(success);
  } catch {
    showToast(failure, "error");
  }
}

/** Add user, generate, send, revoke: the flows behind the Users page's modals */
export function useUserActions(reload: () => void, maskedOf: (u: UserModel) => string) {
  const [addOpen, setAddOpen] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [tokenModal, setTokenModal] = useState<TokenModalState | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<{ user: UserModel; masked: string } | null>(null);

  const openAdd = useCallback(() => { setAddError(null); setAddOpen(true); }, []);
  const closeAdd = useCallback(() => setAddOpen(false), []);
  const closeToken = useCallback(() => setTokenModal(null), []);

  const showToken = (user: UserModel, t: NewTokenModel) =>
    setTokenModal({ user, token: t.token, lifetime: UserService.lifetimeLabel(t.expiresAt), replaced: t.replaced, sending: false });

  const addUser = useCallback(
    async (input: { name: string; email: string; appIds: string[]; sendToken: boolean }) => {
      const problem = UserService.validateNewUser(input);
      if (problem) return setAddError(problem);
      setAddError(null);
      const r = await runWithLoading("Adding user…", (signal) => userService.addUser({ ...input, name: input.name.trim(), email: input.email.trim() }, signal));
      if (!r.ok) return setAddError(message(r.error));
      setAddOpen(false);
      reload();
      if (r.value.token) showToken(r.value.user, r.value.token);
      else if (r.value.tokenError) showToast(r.value.tokenError, "error");
      else showToast(`${input.name.trim()} added.`);
    },
    [reload],
  );

  const generate = useCallback(
    async (user: UserModel) => {
      const r = await runWithLoading("Generating token…", (signal) => userService.generate(user.id, signal));
      if (!r.ok) return showToast(message(r.error), "error");
      reload();
      showToken(user, r.value);
    },
    [reload],
  );

  const send = useCallback(async () => {
    if (!tokenModal) return;
    setTokenModal({ ...tokenModal, sending: true, error: undefined });
    const r = await runWithLoading("Sending token…", (signal) => userService.sendByEmail(tokenModal.user.id, signal), "Please keep this window open.");
    if (!r.ok) return setTokenModal((m) => (m ? { ...m, sending: false, error: message(r.error) } : m));
    const email = tokenModal.user.email;
    setTokenModal(null);
    reload();
    showToast(`Token sent to ${email}.`);
  }, [tokenModal, reload]);

  const copyToken = useCallback(() => {
    if (tokenModal) void copy(tokenModal.token.join(""), "Could not copy. Select the token manually.", "Token copied.");
  }, [tokenModal]);

  const askRevoke = useCallback((user: UserModel) => setRevokeTarget({ user, masked: maskedOf(user) }), [maskedOf]);
  const cancelRevoke = useCallback(() => setRevokeTarget(null), []);
  const revoke = useCallback(async () => {
    if (!revokeTarget) return;
    const { user } = revokeTarget;
    setRevokeTarget(null);
    const r = await runWithLoading("Revoking token…", (signal) => userService.revoke(user.id, signal));
    if (!r.ok) showToast(message(r.error), "error");
    else showToast(`Token for ${user.name} revoked.`);
    reload();
  }, [revokeTarget, reload]);

  return { addOpen, addError, setAddError, openAdd, closeAdd, addUser, tokenModal, closeToken, generate, send, copyToken, revokeTarget, askRevoke, cancelRevoke, revoke };
}
