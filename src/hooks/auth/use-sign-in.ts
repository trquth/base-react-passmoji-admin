import { useCallback, useState } from "react";
import { authService } from "~/container/app.singleton";
import { useAuthStore } from "~/stores/auth/auth.store";
import { runWithLoading } from "~/hooks/common/use-loading-gate";
import type { AppSignInResult, SignInFailure } from "~/models/auth/auth.model";

export type SignInState =
  | { stage: "form"; failure?: SignInFailure }
  | { stage: "paused"; retryAfterSeconds: number | null }
  | { stage: "done"; message: string; redirectUri?: string };

/** One hook for both sign-in modes: admin (no app) and end user (`clientId`) */
export function useSignIn(clientId: string | null) {
  const [state, setState] = useState<SignInState>({ stage: "form" });

  const reset = useCallback(() => setState((s) => (s.stage === "form" && !s.failure ? s : { stage: "form" })), []);

  const submit = useCallback(
    async (email: string, passcode: string): Promise<AppSignInResult | "admin" | undefined> => {
      const result = await runWithLoading("Signing you in…", async () => (clientId ? authService.signInApp(clientId, email, passcode) : authService.signInAdmin(email, passcode)));
      if (!result.ok) return undefined;
      const out = result.value;
      if (!out.ok) {
        const f = out.failure;
        setState(f.kind === "paused" ? { stage: "paused", retryAfterSeconds: f.retryAfterSeconds } : { stage: "form", failure: f });
        return undefined;
      }
      if ("result" in out) {
        setState({ stage: "done", message: out.result.message, redirectUri: out.result.redirectUri });
        return out.result;
      }
      useAuthStore.getState().start(out.admin);
      setState({ stage: "done", message: "Opening Passmoji Admin…" });
      return "admin";
    },
    [clientId],
  );

  return { state, submit, reset };
}
