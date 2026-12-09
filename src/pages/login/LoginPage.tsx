import { memo, type FC } from "react";
import { useLocation } from "react-router";
import { LoginPanel } from "./LoginPanel";
import { LoginForm } from "./LoginForm";
import { PausedIllustration, ShieldCheckIllustration } from "~/components/brand/SpotIllustrations";
import { LoginViewUtil } from "~/utils/login-view.util";
import { useLoginForm } from "~/hooks/auth/use-login-form";
import { useAuthNotice } from "~/hooks/auth/use-auth-notice";

export const LoginPage: FC = memo(() => {
  const { search } = useLocation();
  const clientId = LoginViewUtil.appFromSearch(search);
  const vm = useLoginForm(clientId);
  useAuthNotice();
  const { state } = vm;

  return (
    <div className="grid min-h-screen grid-cols-[5fr_7fr] max-[860px]:grid-cols-1 max-[860px]:grid-rows-[auto_1fr]">
      <LoginPanel />
      <main className="flex items-center justify-center bg-(--color-w-surface) px-6 py-12">
        <div className="flex w-full max-w-[400px] flex-col gap-4">
          {/* The app chip needs a public app lookup (Blocked on API); the admin shows its own */}
          {!clientId && (
            <span className="inline-flex items-center gap-2 text-[14px] text-(--color-w-ink-soft)">
              <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-lg border-[1.5px] border-(--color-w-accent) text-[13px] font-bold text-(--color-w-accent)">P</span>
              Passmoji Admin
            </span>
          )}
          {state.stage === "form" && <LoginForm vm={vm} admin={!clientId} />}
          {state.stage === "paused" && (
            <div role="alert" className="flex flex-col items-center gap-2 pb-1 pt-3 text-center">
              <PausedIllustration />
              <div className="text-[17px] font-semibold">Sign-in is paused for a while</div>
              <div className="max-w-[380px] text-[14px] text-(--color-w-muted)">{LoginViewUtil.pausedBody(state.retryAfterSeconds)}</div>
            </div>
          )}
          {state.stage === "done" && (
            <div role="status" className="flex flex-col items-center gap-2.5 py-4 text-center">
              <ShieldCheckIllustration />
              <h1 className="text-[22px] font-bold">You’re signed in</h1>
              <p className="text-(--color-w-muted)">{state.message}</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
});
