import { memo, type FC, type ReactNode } from "react";
import { AppIcons } from "~/constants/app-icons";
import { cn } from "~/components/common/shadcn";

/** Form alert: amber (Add user, Add app, Trust an IP) or red (admin modals, sign-in) */
export const FormAlertWrapper: FC<{ tone?: "warning" | "danger"; children: ReactNode }> = memo(({ tone = "warning", children }) => (
  <div role="alert" className={cn("flex items-center gap-2 rounded-[10px] px-3 py-2.5 text-[14px]", tone === "warning" ? "bg-(--color-w-warning-soft) text-(--color-w-warning)" : "bg-(--color-w-danger-soft) text-(--color-w-danger)")}>
    <AppIcons.ALERT_FORM size={18} aria-hidden="true" className="flex-none" />
    {children}
  </div>
));

/** Load failure with Retry */
export const ErrorBannerWrapper: FC<{ message: string; onRetry: () => void }> = memo(({ message, onRetry }) => (
  <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-(--color-w-danger-line) bg-(--color-w-danger-soft) px-4 py-3 text-[14px] text-(--color-w-danger)">
    <span className="flex items-center gap-2"><AppIcons.ALERT_FORM size={18} aria-hidden="true" />{message}</span>
    <button type="button" onClick={onRetry} className="min-h-10 rounded-[10px] border border-(--color-w-danger-line) bg-white px-3 font-medium">Retry</button>
  </div>
));
