export interface LogoProps {
  size?: number;
  /** 'light' = white tile with navy dots, 'navy' = navy tile with white dots */
  tone?: 'light' | 'navy';
  animated?: boolean;
}

const DOTS: Array<[number, number]> = [[18, 18], [32, 18], [46, 18], [46, 32], [46, 46]];
const FADED: Array<[number, number]> = [[18, 32], [32, 32], [18, 46], [32, 46]];

export function Logo({ size = 36, tone = 'light', animated = false }: LogoProps) {
  const tile = tone === 'light' ? 'var(--white)' : 'var(--navy-700)';
  const ink = tone === 'light' ? 'var(--navy-700)' : 'var(--white)';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={tile} />
      <path
        className={animated ? 'pm-draw' : undefined}
        d="M18 18L32 18L46 18L46 32L46 46"
        fill="none"
        stroke={ink}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {DOTS.map(([x, y], i) => (
        <circle key={i} className={animated ? 'pm-dot' : undefined} style={animated ? { animationDelay: `${i * 0.3}s` } : undefined} cx={x} cy={y} r="4.2" fill={ink} />
      ))}
      {FADED.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.6" fill={ink} fillOpacity="0.4" />
      ))}
    </svg>
  );
}
