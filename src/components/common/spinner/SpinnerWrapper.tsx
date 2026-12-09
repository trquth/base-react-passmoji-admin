import { memo, type FC } from "react";

/** WSpinner: track ACCENT_SOFT, arc ACCENT, 0.8 s. `onDark` swaps to white for filled buttons. */
export const SpinnerWrapper: FC<{ size?: number; onDark?: boolean; label?: string }> = memo(({ size = 24, onDark = false, label }) => (
  <span
    role={label ? "status" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
    style={{ width: size, height: size, borderWidth: Math.max(2, size / 8) }}
    className={`inline-block shrink-0 animate-(--animate-spin-ring) rounded-full border-solid ${onDark ? "border-white/30 border-t-white" : "border-(--color-w-accent-soft) border-t-(--color-w-accent)"}`}
  />
));
