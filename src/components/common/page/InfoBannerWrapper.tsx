import { memo, type FC, type ReactNode } from "react";
import { AppIcons } from "~/constants/app-icons";

/** ACCENT_SOFT banner with the shield icon and an optional link/action on the right */
export const InfoBannerWrapper: FC<{ children: ReactNode; action?: ReactNode }> = memo(({ children, action }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-(--color-w-accent-soft) px-4 py-3 text-[14px] text-(--color-w-accent-deep)">
    <span className="flex items-center gap-2.5"><AppIcons.SHIELD size={18} aria-hidden="true" className="flex-none" />{children}</span>
    {action}
  </div>
));
