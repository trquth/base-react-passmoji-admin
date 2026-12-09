import { memo, type FC, type ReactNode } from "react";
import { cn } from "~/components/common/shadcn";

export type BadgeTone = "success" | "warning" | "danger" | "danger-solid" | "neutral" | "accent" | "accent-solid";
const TONES: Record<BadgeTone, string> = {
  success: "bg-(--color-w-success-soft) text-(--color-w-success)",
  warning: "bg-(--color-w-warning-soft) text-(--color-w-warning)",
  danger: "bg-(--color-w-danger-soft) text-(--color-w-danger)",
  "danger-solid": "bg-(--color-w-danger) text-white",
  neutral: "bg-(--color-w-neutral) text-(--color-w-ink-soft)",
  accent: "bg-(--color-w-accent-soft) text-(--color-w-accent)",
  "accent-solid": "bg-(--color-w-accent) text-white",
};

export const BadgeWrapper: FC<{ tone: BadgeTone; children: ReactNode; className?: string }> = memo(({ tone, children, className }) => (
  <span className={cn("inline-block whitespace-nowrap rounded-full px-2.5 py-[3px] text-[12px] font-semibold", TONES[tone], className)}>{children}</span>
));

/** App letter tile (22px, radius 6, 1.5px ACCENT border) with the app name as its tooltip and, optionally, beside it */
export const LetterChipWrapper: FC<{ letter: string; name: string; showName?: boolean; muted?: boolean }> = memo(({ letter, name, showName, muted }) => (
  <span title={name} className="inline-flex items-center gap-1.5 text-[13px]">
    <span aria-hidden="true" className={cn("flex size-[22px] items-center justify-center rounded-md border-[1.5px] text-[11px] font-bold", muted ? "border-(--color-w-disabled-tile) text-(--color-w-disabled-tile)" : "border-(--color-w-accent) text-(--color-w-accent)")}>{letter}</span>
    {showName ? name : <span className="sr-only">{name}</span>}
  </span>
));
