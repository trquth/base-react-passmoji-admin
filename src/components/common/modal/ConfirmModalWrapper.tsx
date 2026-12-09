import { memo, type FC, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { WButton } from "@/components/common/button";
import { ConfirmMark, type ConfirmMarkKind } from "~/components/brand/ConfirmMarks";
import { AppIcons } from "~/constants/app-icons";
import { AppTypography } from "~/constants/app-fonts";
import { ModalWrapper } from "./ModalWrapper";

export interface ConfirmModalProps {
  open: boolean;
  title: string;
  body: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Red action button and a warning role when true; navy otherwise */
  danger?: boolean;
  /** `alertdialog` also for non-destructive warnings ("Make a new admin passcode?") */
  alert?: boolean;
  mark?: ConfirmMarkKind;
  /** The Users revoke dialog draws a 44px red circle icon instead of a mini illustration */
  circleIcon?: boolean;
  /** Extra content (e.g. the owner's passcode field) between the body and the buttons */
  children?: ReactNode;
  confirmIcon?: ReactNode;
  confirmPending?: boolean;
  width?: number;
}

export const ConfirmModalWrapper: FC<ConfirmModalProps> = memo(({ open, title, body, confirmLabel, cancelLabel, onConfirm, onCancel, danger, alert, mark = "warn-off", circleIcon, children, confirmIcon, confirmPending, width = 440 }) => (
  <ModalWrapper open={open} onClose={onCancel} title={title} headless width={width} role={danger || alert ? "alertdialog" : "dialog"}>
    <div className="flex items-start gap-3.5">
      {circleIcon ? (
        <span aria-hidden="true" className="flex size-11 flex-none items-center justify-center rounded-full bg-(--color-w-danger-soft) text-(--color-w-danger)"><AppIcons.ALERT_FORM size={22} /></span>
      ) : (
        <ConfirmMark kind={mark} />
      )}
      <div className="flex flex-col gap-1">
        <h3 aria-hidden="true" className={AppTypography.MODAL_TITLE}>{title}</h3>
        <Dialog.Description className="text-[14px] text-(--color-w-muted)">{body}</Dialog.Description>
      </div>
    </div>
    {children}
    <div className="flex flex-wrap justify-end gap-2">
      <WButton variant="secondary" onClick={onCancel}>{cancelLabel}</WButton>
      <WButton variant={danger ? "danger" : "primary"} onClick={onConfirm} icon={confirmIcon} pending={confirmPending}>{confirmLabel}</WButton>
    </div>
  </ModalWrapper>
));
