import { memo, type FC, type ReactNode } from "react";

/** Illustration, bold title, muted body, optional action */
export const EmptyStateWrapper: FC<{ illustration: ReactNode; title: string; body: string; action?: ReactNode }> = memo(({ illustration, title, body, action }) => (
  <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
    {illustration}
    <div className="font-semibold">{title}</div>
    <div className="max-w-md text-[14px] text-(--color-w-muted)">{body}</div>
    {action && <div className="mt-2">{action}</div>}
  </div>
));
