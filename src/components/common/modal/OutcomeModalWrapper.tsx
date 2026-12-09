import { memo, type FC, type ReactNode } from "react";
import { WButton } from "@/components/common/button";
import { ModalWrapper } from "./ModalWrapper";

/** A result that deserves a picture: illustration, title, sentence, optional Error ref, buttons */
export const OutcomeModalWrapper: FC<{
  open: boolean; illustration: ReactNode; title: string; body: string; errorRef?: string;
  primaryLabel: string; onPrimary: () => void; secondaryLabel?: string; onSecondary?: () => void;
}> = memo(({ open, illustration, title, body, errorRef, primaryLabel, onPrimary, secondaryLabel, onSecondary }) => (
  <ModalWrapper open={open} onClose={onSecondary ?? onPrimary} title={title} headless width={420}>
    <div className="flex flex-col items-center gap-2 text-center">
      {illustration}
      <h3 className="text-[18px] font-bold" aria-hidden="true">{title}</h3>
      <p className="text-[14px] text-(--color-w-muted)">{body}</p>
      {errorRef && <code className="mt-1 w-full rounded-lg bg-(--color-w-ground) px-3 py-2.5 text-left font-mono-app text-[12px]">Error ref: {errorRef}</code>}
    </div>
    <div className="flex flex-wrap justify-end gap-2">
      {secondaryLabel && <WButton variant="secondary" onClick={onSecondary}>{secondaryLabel}</WButton>}
      <WButton onClick={onPrimary}>{primaryLabel}</WButton>
    </div>
  </ModalWrapper>
));
