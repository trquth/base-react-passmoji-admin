import { memo, type FC, type InputHTMLAttributes } from "react";

export const CheckboxWrapper: FC<{ label: string } & Omit<InputHTMLAttributes<HTMLInputElement>, "type">> = memo(({ label, ...rest }) => (
  <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-[14px]">
    <input type="checkbox" className="size-[18px] accent-(--color-w-accent)" {...rest} />
    {label}
  </label>
));
