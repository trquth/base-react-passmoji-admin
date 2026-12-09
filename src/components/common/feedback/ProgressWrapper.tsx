import { memo, type FC } from "react";

/** 4px bar that moves while the end is unknown; 8px filled bar with aria-valuenow when `value` (0-100) is given */
export const ProgressWrapper: FC<{ value?: number; label: string }> = memo(({ value, label }) =>
  value === undefined ? (
    <div role="progressbar" aria-label={label} className="relative h-1 w-full overflow-hidden rounded-full bg-(--color-w-accent-soft)">
      <span className="absolute inset-y-0 left-0 w-2/5 animate-(--animate-sweep) rounded-full bg-(--color-w-accent)" />
    </div>
  ) : (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className="h-2 w-full overflow-hidden rounded-full bg-(--color-w-accent-soft)">
      <span className="block h-full rounded-full bg-(--color-w-accent) transition-[width]" style={{ width: `${value}%` }} />
    </div>
  ),
);
