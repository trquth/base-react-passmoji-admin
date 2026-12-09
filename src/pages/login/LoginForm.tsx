import { memo, type FC } from "react";
import { AppIcons } from "~/constants/app-icons";
import { AppTypography } from "~/constants/app-fonts";
import { WFormAlert } from "@/components/common/feedback";
import { cn } from "~/components/common/shadcn";
import type { useLoginForm } from "~/hooks/auth/use-login-form";

type Vm = ReturnType<typeof useLoginForm>;

const FIELD = "min-h-[52px] w-full rounded-xl bg-(--color-w-surface) px-3.5 text-(--color-w-ink)";

export const LoginForm: FC<{ vm: Vm; admin: boolean }> = memo(({ vm, admin }) => (
  <form
    noValidate onSubmit={(e) => { e.preventDefault(); void vm.onSubmit(); }}
    className="flex flex-col gap-5"
  >
    <div>
      <h1 className={AppTypography.PAGE_TITLE}>Sign in</h1>
      <p className="mt-1 text-(--color-w-muted)">Use the email your Passmoji admin added you with, and the passcode they sent you.</p>
    </div>
    {vm.alertText && <WFormAlert tone="danger">{vm.alertText}</WFormAlert>}
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5 text-[14px] font-medium">
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email" type="email" value={vm.email} onChange={(e) => vm.onEmail(e.target.value)} autoComplete="username" inputMode="email" autoCapitalize="off" spellCheck={false}
          placeholder="you@example.com" aria-invalid={vm.emailInvalid || undefined} aria-describedby="email-hint"
          className={cn(FIELD, "text-[16px]", vm.emailInvalid || vm.outlined ? "border-2 border-(--color-w-danger)" : "border border-(--color-w-border-input)")}
        />
        <span id="email-hint" className={cn("text-[13px] font-normal", vm.emailInvalid ? "text-(--color-w-danger)" : "text-(--color-w-muted)")}>{vm.emailHint}</span>
      </div>
      <div className="flex flex-col gap-1.5 text-[14px] font-medium">
        <label htmlFor="login-passcode">Passcode</label>
        <span className="relative flex items-center">
          <input
            id="login-passcode" ref={vm.passcodeRef} type={vm.show ? "text" : "password"} value={vm.passcode} onChange={(e) => vm.onPasscode(e.target.value)}
            autoComplete="one-time-code" autoCapitalize="off" spellCheck={false} aria-describedby="code-hint"
            className={cn(FIELD, AppTypography.PASSCODE_INPUT, "pr-[52px]", vm.outlined ? "border-2 border-(--color-w-danger)" : "border border-(--color-w-border-input)")}
          />
          <button
            type="button" onClick={() => vm.setShow(!vm.show)} aria-label={vm.show ? "Hide passcode" : "Show passcode"} aria-pressed={vm.show}
            className="absolute right-1 flex size-11 items-center justify-center rounded-[10px] text-(--color-w-ink-soft)"
          >
            {vm.show ? <AppIcons.HIDE size={20} aria-hidden="true" /> : <AppIcons.SHOW size={20} aria-hidden="true" />}
          </button>
        </span>
        <span id="code-hint" className="text-[13px] font-normal text-(--color-w-muted)">Paste it exactly as you received it.</span>
      </div>
      <button
        type="submit" aria-disabled={!vm.ready}
        className={cn("min-h-12 rounded-xl text-[16px] font-semibold", vm.ready ? "bg-(--color-w-accent) text-white" : "cursor-not-allowed bg-(--color-w-border) text-(--color-w-muted)")}
      >
        Sign in
      </button>
    </div>
    <p className="text-[14px] text-(--color-w-muted)">
      {admin ? "Lost your admin passcode? How to recover the admin passcode" : "No passcode, or yours has expired? Ask your Passmoji admin for a new one."}
    </p>
  </form>
));
