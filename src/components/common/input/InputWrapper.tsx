import { forwardRef, memo, type InputHTMLAttributes } from "react";
import { cn } from "~/components/common/shadcn";
import { AppStyles } from "~/constants/app-styles";

export const InputWrapper = memo(
  forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { mono?: boolean; invalid?: boolean }>(({ mono, invalid, className, ...rest }, ref) => (
    <input ref={ref} aria-invalid={invalid || undefined} className={cn(AppStyles.FIELD, mono && "font-mono-app", invalid && AppStyles.FIELD_INVALID, className)} {...rest} />
  )),
);
