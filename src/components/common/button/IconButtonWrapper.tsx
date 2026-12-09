import { memo, type ButtonHTMLAttributes, type FC, type ReactNode } from "react";
import { cn } from "~/components/common/shadcn";

/** Icon-only 44px button; `label` is required for the accessible name */
export const IconButtonWrapper: FC<{ label: string; children: ReactNode; small?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>> = memo(({ label, children, small, className, type = "button", ...rest }) => (
  <button type={type} aria-label={label} title={label} className={cn("inline-flex items-center justify-center rounded-[10px] text-(--color-w-ink-soft) hover:bg-(--color-w-neutral)", small ? "size-8" : "size-11", className)} {...rest}>
    <span aria-hidden="true" className="inline-flex">{children}</span>
  </button>
));
