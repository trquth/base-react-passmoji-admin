import { memo, type FC, type ReactNode } from "react";
import { WButton } from "@/components/common/button";
import { WEmojiGrid } from "@/components/common/emoji";
import { WFormAlert } from "@/components/common/feedback";
import { ModalWrapper } from "./ModalWrapper";

export interface OnceSecretModalProps {
  open: boolean;
  title: string;
  description?: ReactNode;
  /** 20 emojis for a token or passcode */
  emojis?: string[];
  /** Names the emoji group: "Token" for a user token, "Passcode" (default) for an admin passcode */
  codeKind?: "Passcode" | "Token";
  /** A client secret, shown in a mono box */
  secretText?: string;
  secretLabel?: string;
  /** Replaced-note, shown above the only-time line */
  replacedNote?: string;
  /** The "only time" sentence */
  onlyTime: string;
  /** Client secrets use an amber note instead of muted text */
  onlyTimeAsNote?: boolean;
  copyLabel?: string;
  onCopy: () => void;
  primaryLabel: string;
  primaryIcon?: ReactNode;
  primaryPending?: boolean;
  onPrimary: () => void;
  /** Token and client-secret modals have the X; admin-passcode modals do not */
  closable?: boolean;
  onClose?: () => void;
  /** An error from the primary action (e.g. mail failed), shown above the buttons; a modal with no X then offers Close so it can not trap the admin */
  error?: string;
}

/** Shows a secret once. The secret lives only in these props; Escape never closes this modal. */
export const OnceSecretModalWrapper: FC<OnceSecretModalProps> = memo(({ open, title, description, emojis, codeKind, secretText, secretLabel, replacedNote, onlyTime, onlyTimeAsNote, copyLabel = "Copy", onCopy, primaryLabel, primaryIcon, primaryPending, onPrimary, closable, onClose, error }) => (
  <ModalWrapper open={open} onClose={onClose ?? onPrimary} title={title} description={description} width={520} showClose={closable} escapable={false}>
    {emojis && <WEmojiGrid emojis={emojis} kind={codeKind} />}
    {secretText !== undefined && (
      <div className="flex flex-col gap-1.5">
        {secretLabel && <span className="text-[14px] font-medium">{secretLabel}</span>}
        <code className="select-all break-all rounded-[10px] border border-(--color-w-border-button) bg-(--color-w-ground) p-3 font-mono-app text-[14px]">{secretText}</code>
      </div>
    )}
    {replacedNote && <div className="rounded-[10px] bg-(--color-w-warning-soft) px-3 py-2.5 text-[14px] text-(--color-w-warning)">{replacedNote}</div>}
    {onlyTimeAsNote ? <WFormAlert>{onlyTime}</WFormAlert> : <p className="text-[13px] text-(--color-w-muted)">{onlyTime}</p>}
    {error && <WFormAlert tone="danger">{error}</WFormAlert>}
    <div className="flex flex-wrap justify-end gap-2">
      <WButton variant="secondary" onClick={onCopy}>{copyLabel}</WButton>
      {error && !closable && onClose && <WButton variant="secondary" onClick={onClose}>Close</WButton>}
      <WButton onClick={onPrimary} icon={primaryIcon} pending={primaryPending} pendingLabel="Sending…">{primaryLabel}</WButton>
    </div>
  </ModalWrapper>
));
