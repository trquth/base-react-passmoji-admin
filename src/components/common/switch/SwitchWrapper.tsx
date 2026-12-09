import { memo, type FC } from "react";
import { cn } from "~/components/common/shadcn";

/** 56 x 44 hit area around a 46 x 26 track with a 20px knob. Shows the server's value only. */
export const SwitchWrapper: FC<{ checked: boolean; onChange: (next: boolean) => void; label: string }> = memo(({ checked, onChange, label }) => (
  <button type="button" aria-pressed={checked} aria-label={label} onClick={() => onChange(!checked)} className="flex h-11 w-14 flex-none items-center justify-center">
    <span className={cn("relative h-[26px] w-[46px] rounded-full transition-colors", checked ? "bg-(--color-w-accent)" : "bg-(--color-w-switch-off)")}>
      <span className={cn("absolute top-[3px] size-5 rounded-full bg-white transition-all", checked ? "left-[23px]" : "left-[3px]")} />
    </span>
  </button>
));
