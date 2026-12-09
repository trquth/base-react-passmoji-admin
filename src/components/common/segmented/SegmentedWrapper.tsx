import { memo, type FC } from "react";
import { cn } from "~/components/common/shadcn";

export type SegmentedTone = "accent" | "danger" | "warning" | "success" | "neutral";
const TINT: Record<SegmentedTone, string> = {
  accent: "bg-(--color-w-accent-soft) text-(--color-w-accent-deep)",
  danger: "bg-(--color-w-danger-soft) text-(--color-w-danger)",
  warning: "bg-(--color-w-warning-soft) text-(--color-w-warning)",
  success: "bg-(--color-w-success-soft) text-(--color-w-success)",
  neutral: "bg-(--color-w-neutral) text-(--color-w-ink-soft)",
};

/** Filter with counts ("Filter by token"): 12px outside, 9px inside, `aria-pressed` on each option */
export const SegmentedWrapper: FC<{ label: string; value: string; onChange: (v: string) => void; options: Array<{ value: string; label: string; count: number; tone: SegmentedTone }> }> = memo(({ label, value, onChange, options }) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-1 rounded-xl bg-(--color-w-neutral) p-1">
    {options.map((o) => {
      const on = o.value === value;
      return (
        <button
          key={o.value} type="button" aria-pressed={on} onClick={() => onChange(o.value)}
          className={cn("flex min-h-10 items-center gap-2 rounded-[9px] pl-3 pr-2.5 text-[14px]", on ? "bg-white font-semibold text-(--color-w-ink) shadow-[0_1px_3px_rgba(18,21,28,0.14)]" : "font-medium text-(--color-w-ink-soft)")}
        >
          {o.label}
          <span className={cn("min-w-6 rounded-full px-[7px] text-center text-[12px] font-semibold leading-5", on ? TINT[o.tone] : "bg-white text-(--color-w-ink-soft)")}>{o.count}</span>
        </button>
      );
    })}
  </div>
));
