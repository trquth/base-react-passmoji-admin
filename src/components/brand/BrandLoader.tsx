import { memo, type FC } from "react";

/** The "7" draws itself (2.2 s, dots 0.3 s apart); static under reduced motion */
export const BrandLoader: FC<{ size?: number }> = memo(({ size = 72 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="14" fill="var(--color-w-accent)" />
    <path
      d="M18 18L32 18L46 18L46 32L46 46" fill="none" stroke="var(--color-w-surface)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
      pathLength={1} strokeDasharray={1} className="pm-draw animate-(--animate-draw)"
    />
    {[[18, 18], [32, 18], [46, 18], [46, 32], [46, 46]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="4.2" fill="var(--color-w-surface)" style={{ animation: `pm-dot 2.2s ease-in-out ${i * 0.3}s infinite` }} />
    ))}
  </svg>
));
