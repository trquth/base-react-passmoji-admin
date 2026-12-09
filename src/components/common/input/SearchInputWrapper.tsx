import { memo, type FC } from "react";
import { AppIcons } from "~/constants/app-icons";
import { AppStyles } from "~/constants/app-styles";

/** Search box with a hidden label and a leading icon */
export const SearchInputWrapper: FC<{ value: string; onChange: (v: string) => void; placeholder: string; label: string }> = memo(({ value, onChange, placeholder, label }) => (
  <label className="relative flex max-w-[360px] flex-[1_1_260px] items-center">
    <span className={AppStyles.SR_ONLY}>{label}</span>
    <AppIcons.SEARCH aria-hidden="true" size={18} className="pointer-events-none absolute left-3 text-(--color-w-muted)" />
    <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${AppStyles.FIELD} pl-[38px]`} />
  </label>
));
