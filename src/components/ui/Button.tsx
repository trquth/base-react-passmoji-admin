import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'dark' | 'secondary' | 'danger' | 'danger-solid';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  large?: boolean;
  small?: boolean;
}

export function Button({ variant = 'primary', large, small, className = '', type = 'button', ...rest }: ButtonProps) {
  const cls = ['btn', `btn-${variant}`, large ? 'btn-lg' : '', small ? 'btn-sm' : '', className].filter(Boolean).join(' ');
  return <button type={type} className={cls} {...rest} />;
}
