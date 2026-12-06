import { Chip } from './Chip';

export interface ChoiceOption<T> { value: T; label: string }
export interface ChoiceGroupProps<T extends string | number> {
  label: string;
  options: ChoiceOption<T>[];
  value: T;
  onChange: (v: T) => void;
  hint?: string;
}

/** Single choice made of pressable chips. */
export function ChoiceGroup<T extends string | number>({ label, options, value, onChange, hint }: ChoiceGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className="field">
      <span style={{ fontWeight: 600 }}>{label}</span>
      <div className="chips">
        {options.map((o) => <Chip key={String(o.value)} selected={o.value === value} onClick={() => onChange(o.value)}>{o.label}</Chip>)}
      </div>
      {hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}
