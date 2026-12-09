import { memo, type FC } from "react";

/** "Pattern 7": a 3 x 3 unlock pattern drawn 1-2-3-6-9. `inverted` is the logo tile (white tile, navy strokes, no start ring). */
const DOTS: Array<[number, number]> = [[18, 18], [32, 18], [46, 18], [18, 32], [32, 32], [46, 32], [18, 46], [32, 46], [46, 46]];
const ACTIVE = new Set([0, 1, 2, 5, 8]);

export const AppIcon: FC<{ size?: number; inverted?: boolean; title?: string }> = memo(({ size = 36, inverted = false, title }) => {
  const stroke = inverted ? "var(--color-w-accent)" : "var(--color-w-surface)";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} className="flex-none">
      <rect width="64" height="64" rx="14" fill={inverted ? "var(--color-w-surface)" : "var(--color-w-accent)"} />
      <path d="M18 18L32 18L46 18L46 32L46 46" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {!inverted && <circle cx="18" cy="18" r="7.5" fill="none" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.6" />}
      {DOTS.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={ACTIVE.has(i) ? 4.2 : 2.6} fill={stroke} fillOpacity={ACTIVE.has(i) ? 1 : 0.4} />
      ))}
    </svg>
  );
});
