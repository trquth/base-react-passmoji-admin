import { memo, type FC, type ReactNode } from "react";
import { cn } from "~/components/common/shadcn";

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

/** Toggle buttons with aria-pressed (e.g. the app choices in Add user) */
export const ChoiceGroupWrapper: FC<{ label: string; options: Array<{ value: string; label: ReactNode; pressed: boolean }>; onToggle: (value: string) => void }> = memo(({ label, options, onToggle }) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {options.map((o) => (
      <button
        key={o.value} type="button" aria-pressed={o.pressed} onClick={() => onToggle(o.value)}
        className={cn("flex min-h-11 items-center gap-2 rounded-[10px] px-3 text-[14px]", o.pressed ? "border-2 border-(--color-w-accent) bg-(--color-w-accent-soft) font-semibold text-(--color-w-accent)" : "border border-(--color-w-border-button) bg-(--color-w-surface)")}
      >
        {o.label}
      </button>
    ))}
  </div>
));
