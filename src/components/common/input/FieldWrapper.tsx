import { memo, type FC, type ReactNode } from "react";
import { AppStyles } from "~/constants/app-styles";

/** Label + control + hint; `error` (when set) replaces the hint's tone */
export const FieldWrapper: FC<{ label: string; hint?: ReactNode; hintId?: string; children: ReactNode; className?: string }> = memo(({ label, hint, hintId, children, className }) => (
  <label className={`${AppStyles.LABEL} ${className ?? ""}`}>
    {label}
    {children}
    {hint && <span id={hintId} className={AppStyles.HINT}>{hint}</span>}
  </label>
));
