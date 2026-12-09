import { memo, type FC } from "react";
import { Dialog } from "radix-ui";
import { BrandLoader } from "~/components/brand/BrandLoader";
import { PageZIndex } from "~/constants/app-styles";
import { AppIcons } from "~/constants/app-icons";
import { WButton } from "@/components/common/button";
import { WSpinner } from "@/components/common/spinner";
import { cn } from "~/components/common/shadcn";

export type LoadingStepState = "done" | "active" | "waiting";
export interface LoadingModalProps {
  open: boolean;
  title: string;
  message?: string;
  steps?: Array<{ label: string; state: LoadingStepState }>;
  /** After the slow threshold: "Still working on it." plus a note and Cancel */
  slow?: boolean;
  onCancel?: () => void;
  /** Stepped job finished: success check instead of the loader */
  done?: boolean;
  /** Cancelled: no loader */
  cancelled?: boolean;
}

const STEP_SR: Record<LoadingStepState, string> = { done: ", done", active: ", in progress", waiting: ", waiting" };

/** Blocks the page while an API call runs. Own scrim (z-index 70); Escape does nothing. */
export const LoadingModalWrapper: FC<LoadingModalProps> = memo(({ open, title, message, steps, slow, onCancel, done, cancelled }) => (
  <Dialog.Root open={open}>
    <Dialog.Portal>
      <Dialog.Overlay style={{ zIndex: PageZIndex.LOADING }} className="fixed inset-0 bg-[rgba(18,21,28,0.55)]" />
      <div style={{ zIndex: PageZIndex.LOADING }} className="pointer-events-none fixed inset-0 flex items-center justify-center p-6">
        <Dialog.Content
          aria-busy={!done && !cancelled} aria-describedby={undefined} style={{ maxWidth: 360 }}
          onEscapeKeyDown={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}
          className="pointer-events-auto flex w-full flex-col items-center gap-4 rounded-[18px] bg-(--color-w-surface) px-6 pb-6 pt-7 text-center shadow-[0_20px_40px_rgba(18,21,28,0.25)] outline-none"
        >
          {done ? (
            <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full bg-(--color-w-success-soft) text-(--color-w-success)"><AppIcons.CHECK size={34} strokeWidth={2.5} /></span>
          ) : !cancelled ? (
            <BrandLoader size={64} />
          ) : null}
          <div aria-live="polite" className="flex flex-col gap-1">
            <Dialog.Title className="text-[18px] font-bold">{cancelled ? "Cancelled" : title}</Dialog.Title>
            <p className="text-[14px] text-(--color-w-muted)">{cancelled ? "Nothing was changed." : slow ? "Still working on it." : message ?? "This only takes a moment."}</p>
          </div>
          {steps && (
            <ol className="flex w-full flex-col gap-2.5 rounded-xl bg-(--color-w-ground) px-3.5 py-3 text-left text-[14px]">
              {steps.map((s) => (
                <li key={s.label} className="flex items-center gap-2.5">
                  {s.state === "done" && <span aria-hidden="true" className="flex size-5 items-center justify-center rounded-full bg-(--color-w-success) text-white"><AppIcons.CHECK size={12} strokeWidth={3} /></span>}
                  {s.state === "active" && <WSpinner size={20} />}
                  {s.state === "waiting" && <span aria-hidden="true" className="size-5 rounded-full border-2 border-(--color-w-border-input)" />}
                  <span className={cn(s.state === "active" && "font-semibold", s.state === "waiting" && "text-(--color-w-muted)")}>{s.label}<span className="sr-only">{STEP_SR[s.state]}</span></span>
                </li>
              ))}
            </ol>
          )}
          {slow && !cancelled && (
            <>
              <p className="rounded-[10px] bg-(--color-w-warning-soft) px-3 py-2.5 text-[14px] text-(--color-w-warning)">This is taking longer than usual. You can keep waiting or cancel and try again.</p>
              <WButton variant="secondary" onClick={onCancel}>Cancel</WButton>
            </>
          )}
        </Dialog.Content>
      </div>
    </Dialog.Portal>
  </Dialog.Root>
));
