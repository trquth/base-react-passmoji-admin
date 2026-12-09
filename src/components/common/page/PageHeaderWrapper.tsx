import { memo, type FC, type ReactNode } from "react";
import { AppTypography } from "~/constants/app-fonts";

export const PageHeaderWrapper: FC<{ title: string; description: string; action?: ReactNode }> = memo(({ title, description, action }) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className={AppTypography.PAGE_TITLE}>{title}</h1>
      <p className="mt-1 text-(--color-w-muted)">{description}</p>
    </div>
    {action}
  </div>
));
