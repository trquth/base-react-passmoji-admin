import type { InputHTMLAttributes, ReactNode } from 'react';
import { useId } from 'react';

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: ReactNode;
  error?: string;
  large?: boolean;
}

export function Field({ label, hint, error, large, className = '', ...rest }: FieldProps) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className={`input ${large ? 'input-lg' : ''} ${className}`} aria-invalid={error ? true : undefined} aria-describedby={`${id}-d`} {...rest} />
      <span id={`${id}-d`} className={error ? 'field-error' : 'field-hint'} role={error ? 'alert' : undefined}>
        {error ?? hint}
      </span>
    </div>
  );
}
