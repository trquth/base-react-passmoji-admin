export interface FilterTab<K extends string> { key: K; label: string; count: number }

export function FilterTabs<K extends string>({ tabs, value, onChange, label }: { tabs: FilterTab<K>[]; value: K; onChange: (k: K) => void; label: string }) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {tabs.map((t) => (
        <button key={t.key} type="button" className="tab" aria-pressed={value === t.key} onClick={() => onChange(t.key)}>
          {t.label}<span className="tab-count">{t.count}</span>
        </button>
      ))}
    </div>
  );
}
