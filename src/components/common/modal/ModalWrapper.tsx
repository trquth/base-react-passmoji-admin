import { memo, type FC, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { AppIcons } from "~/constants/app-icons";
import { AppStyles, PageZIndex } from "~/constants/app-styles";
import { AppTypography } from "~/constants/app-fonts";
import { cn } from "~/components/common/shadcn";
import { WIconButton } from "@/components/common/button";
import { useRestoreFocus } from "~/hooks/common/use-restore-focus";

export interface ModalProps {
  open: boolean;
  /** Called for Escape and the X only; a click on the scrim never closes */
  onClose: () => void;
  title: string;
  description?: ReactNode;
  /** Max card width in px (360 loading, 440 confirm, 460 forms, 520 secrets) */
  width?: number;
  /** `alertdialog` for warnings; `dialog` otherwise */
  role?: "dialog" | "alertdialog";
  /** Show the 44px X */
  showClose?: boolean;
  /** Escape closes (secret modals set this to false) */
  escapable?: boolean;
  /** Hide the visible title bar (the confirm modal draws its own header beside a mark) */
  headless?: boolean;
  titleId?: string;
  children: ReactNode;
}

/** The base of every modal: scrim, focus trap, Escape, focus return, scroll inside the card */
export const ModalWrapper: FC<ModalProps> = memo(({ open, onClose, title, description, width = 460, role = "dialog", showClose, escapable = true, headless, children }) => {
  const { onCloseAutoFocus } = useRestoreFocus(open);
  return (
  <Dialog.Root open={open}>
    <Dialog.Portal>
      <Dialog.Overlay style={{ zIndex: PageZIndex.MODAL }} className="fixed inset-0 bg-[rgba(18,21,28,0.55)]" />
      <div style={{ zIndex: PageZIndex.MODAL }} className="pointer-events-none fixed inset-0 flex items-center justify-center p-6">
        <Dialog.Content
          role={role} style={{ maxWidth: width }} aria-describedby={description ? undefined : undefined}
          onCloseAutoFocus={onCloseAutoFocus} onEscapeKeyDown={(e) => { if (escapable) onClose(); else e.preventDefault(); }}
          onInteractOutside={(e) => e.preventDefault()} onPointerDownOutside={(e) => e.preventDefault()}
          className={cn(AppStyles.MODAL, "pointer-events-auto max-h-full overflow-auto outline-none")}
        >
          {headless ? (
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className={AppTypography.MODAL_TITLE}>{title}</Dialog.Title>
                {description && <Dialog.Description className="text-[14px] text-(--color-w-muted)">{description}</Dialog.Description>}
              </div>
              {showClose && (
                <WIconButton label="Close" onClick={onClose} className="-mr-2.5 -mt-2.5 flex-none">
                  <AppIcons.CLOSE size={20} />
                </WIconButton>
              )}
            </div>
          )}
          {children}
        </Dialog.Content>
      </div>
    </Dialog.Portal>
  </Dialog.Root>
  );
});
