/** Small chips with the first letter of each app; the full name is the accessible label. */
export function AppChips({ names }: { names: string[] }) {
  if (names.length === 0) return <span className="muted">—</span>;
  return (
    <span className="row" style={{ gap: 4 }}>
      {names.map((n) => <span key={n} className="app-chip" title={n} aria-label={n}>{n.charAt(0).toUpperCase()}</span>)}
    </span>
  );
}
