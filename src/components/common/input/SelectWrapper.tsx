import { memo, type FC, type SelectHTMLAttributes } from "react";
import { cn } from "~/components/common/shadcn";
import { AppStyles } from "~/constants/app-styles";

export const SelectWrapper: FC<SelectHTMLAttributes<HTMLSelectElement> & { options: Array<{ value: string; label: string }> }> = memo(({ options, className, ...rest }) => (
  <select className={cn(AppStyles.FIELD, className)} {...rest}>
    {options.map((o) => (
      <option key={o.value} value={o.value}>{o.label}</option>
    ))}
  </select>
));
