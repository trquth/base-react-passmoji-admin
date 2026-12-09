import { memo, type FC } from "react";
import { cn } from "~/components/common/shadcn";

/** Shimmering placeholder (1.4 s) shaped like what it stands for; static under reduced motion */
export const SkeletonWrapper: FC<{ className?: string }> = memo(({ className }) => (
  <span
    aria-hidden="true"
    className={cn("block animate-(--animate-shimmer) rounded-md bg-[length:200%_100%] bg-[linear-gradient(90deg,var(--color-w-skeleton)_25%,var(--color-w-skeleton-highlight)_50%,var(--color-w-skeleton)_75%)]", className)}
  />
));

export const SkeletonRowsWrapper: FC<{ rows?: number; columns: number }> = memo(({ rows = 5, columns }) => (
  <>
    {Array.from({ length: rows }, (_, r) => (
      <tr key={r} className="border-t border-(--color-w-border)" aria-hidden="true">
        {Array.from({ length: columns }, (_, c) => (
          <td key={c} className="px-3 py-4 first:pl-5 last:pr-5"><SkeletonWrapper className="h-4 w-4/5" /></td>
        ))}
      </tr>
    ))}
  </>
));
