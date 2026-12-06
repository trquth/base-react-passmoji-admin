import type { ButtonHTMLAttributes } from 'react';

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  selected: boolean;
}

export function Chip({ selected, ...rest }: ChipProps) {
  return <button type="button" className="chip" aria-pressed={selected} {...rest} />;
}
