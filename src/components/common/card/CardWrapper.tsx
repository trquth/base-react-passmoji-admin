import { memo, type FC, type ReactNode } from "react";
import { AppStyles } from "~/constants/app-styles";
import { AppTypography } from "~/constants/app-fonts";
import { WButton } from "@/components/common/button";

/** Settings card: h2 + sentence, body, and (when `onSave` is set) a footer under a BORDER rule with Save */
export const CardWrapper: FC<{
  id?: string; title: string; description?: string; action?: ReactNode; children: ReactNode;
  onSave?: () => void; saveDisabled?: boolean; saving?: boolean;
}> = memo(({ id, title, description, action, children, onSave, saveDisabled, saving }) => (
  <section id={id} aria-labelledby={id ? `${id}-h` : undefined} className={`${AppStyles.CARD_PADDED} flex flex-col gap-4 scroll-mt-6`}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 id={id ? `${id}-h` : undefined} className={AppTypography.SECTION_TITLE}>{title}</h2>
        {description && <p className="mt-0.5 text-[14px] text-(--color-w-muted)">{description}</p>}
      </div>
      {action}
    </div>
    {children}
    {onSave && (
      <div className="flex justify-end border-t border-(--color-w-border) pt-3">
        <WButton onClick={onSave} disabled={saveDisabled} pending={saving} pendingLabel="Saving…">Save</WButton>
      </div>
    )}
  </section>
));
