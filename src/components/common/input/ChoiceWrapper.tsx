import { Fragment, memo, type FC, type ReactNode } from "react";
import { cn } from "~/components/common/shadcn";
import { AppIcons } from "~/constants/app-icons";

/** Radio card: a bordered option with a name and a description (2px ACCENT border when selected) */
export const RadioCardWrapper: FC<{ name: string; title: string; description: string; checked: boolean; onChange: () => void }> = memo(({ name, title, description, checked, onChange }) => (
  <label className={cn("flex cursor-pointer items-start gap-2.5 rounded-[10px] p-3 text-[14px]", checked ? "border-2 border-(--color-w-accent) bg-(--color-w-ground)" : "border border-(--color-w-border-button) bg-(--color-w-surface)")}>
    <input type="radio" name={name} checked={checked} onChange={onChange} className="mt-0.5 size-[18px] flex-none accent-(--color-w-accent)" />
    <span className="flex flex-col gap-0.5">
      <span className="font-semibold">{title}</span>
      <span className="text-(--color-w-muted)">{description}</span>
    </span>
  </label>
));

/**
 * Toggle buttons with aria-pressed (e.g. the app choices in Add user). `compact` is 40px high and shows a check
 * when on (the platforms picker); `separatorAfter` draws the 1px divider after an option.
 */
export const ChoiceGroupWrapper: FC<{ label: string; options: Array<{ value: string; label: ReactNode; pressed: boolean; separatorAfter?: boolean }>; onToggle: (value: string) => void; compact?: boolean }> = memo(({ label, options, onToggle, compact }) => (
  <div role="group" aria-label={label} className={cn("flex flex-wrap", compact ? "gap-1.5" : "gap-2")}>
    {options.map((o) => (
      <Fragment key={o.value}>
      <button
        type="button" aria-pressed={o.pressed} onClick={() => onToggle(o.value)}
        className={cn("flex items-center gap-2 rounded-[10px] px-3 text-[14px]", compact ? "min-h-10" : "min-h-11", o.pressed ? "border-2 border-(--color-w-accent) bg-(--color-w-accent-soft) font-semibold text-(--color-w-accent)" : "border border-(--color-w-border-button) bg-(--color-w-surface)")}
      >
        {compact && o.pressed && <AppIcons.CHECK size={16} aria-hidden="true" />}
        {o.label}
      </button>
      {o.separatorAfter && <span aria-hidden="true" className="my-1.5 mx-0.5 w-px self-stretch bg-(--color-w-border)" />}
      </Fragment>
    ))}
  </div>
));
