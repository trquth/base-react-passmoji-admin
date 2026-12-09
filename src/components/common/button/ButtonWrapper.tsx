import { memo, type ButtonHTMLAttributes, type FC, type ReactNode } from "react";
import { cn } from "~/components/common/shadcn";
import { WSpinner } from "@/components/common/spinner";

export type ButtonVariant = "primary" | "dark" | "secondary" | "danger" | "danger-outline" | "ghost";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-(--color-w-accent) text-white hover:brightness-110",
  dark: "bg-(--color-w-accent-deep) text-white hover:brightness-125",
  secondary: "border border-(--color-w-border-button) bg-(--color-w-surface) text-(--color-w-ink) hover:bg-(--color-w-ground)",
  danger: "bg-(--color-w-danger) text-white hover:brightness-110",
  "danger-outline": "border border-(--color-w-danger-line) bg-(--color-w-surface) text-(--color-w-danger) hover:bg-(--color-w-danger-soft)",
  ghost: "bg-transparent text-(--color-w-accent) hover:bg-(--color-w-accent-soft)",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  /** Swaps the label for `pendingLabel` and a spinner, keeps the width, and blocks a second click */
  pending?: boolean;
  pendingLabel?: string;
  /** 40px inline table button instead of 44px */
  compact?: boolean;
  icon?: ReactNode;
  full?: boolean;
}

export const ButtonWrapper: FC<ButtonProps> = memo(({ variant = "primary", pending = false, pendingLabel, compact = false, icon, full, className, children, disabled, type = "button", ...rest }) => (
  <button
    type={type} disabled={disabled || pending} aria-busy={pending || undefined}
    className={cn(
      "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-4 text-[15px] font-semibold transition disabled:opacity-60",
      compact ? "min-h-10 px-3 text-[14px] font-medium" : "min-h-11 px-[18px]",
      variant === "secondary" || compact ? "font-medium" : "",
      full && "w-full", VARIANTS[variant], className,
    )}
    {...rest}
  >
    {pending ? (
      <>
        <span className="invisible inline-flex items-center gap-2" aria-hidden="true">{icon}{children}</span>
        <span className="absolute inset-0 inline-flex items-center justify-center gap-2">
          <WSpinner size={16} onDark={variant === "primary" || variant === "dark" || variant === "danger"} />
          {pendingLabel}
        </span>
      </>
    ) : (
      <>
        {icon}
        {children}
      </>
    )}
  </button>
));
