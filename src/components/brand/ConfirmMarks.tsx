import { memo, type FC } from "react";

/** 56px confirm marks (viewBox 64): a soft-blue disc with a triangle or door and a corner badge, copied from the Apps, Security and Settings boards */
export type ConfirmMarkKind = "warn-off" | "warn-secret" | "warn-remove" | "signout" | "admin-shield" | "admin-remove" | "block";

const Triangle: FC<{ badge: "minus" | "refresh" | "cross"; tone: "warning" | "danger" }> = ({ badge, tone }) => (
  <>
    <circle cx="30" cy="35" r="27" fill="var(--color-w-accent-soft)" />
    <path d="M30 15 L49 48 H11 Z" fill="var(--color-w-surface)" stroke="var(--color-w-accent)" strokeWidth="3" strokeLinejoin="round" />
    <path d="M30 27v10" stroke="var(--color-w-accent)" strokeWidth="3.2" strokeLinecap="round" />
    <circle cx="30" cy="42.5" r="2" fill="var(--color-w-accent)" />
    <circle cx="50" cy="16" r="11" fill={`var(--color-w-${tone})`} stroke="var(--color-w-surface)" strokeWidth="2.5" />
    <path
      d={badge === "minus" ? "M45.5 16h9" : badge === "cross" ? "M46.5 12.5l7 7 M53.5 12.5l-7 7" : "M54.5 16a4.5 4.5 0 1 1-1.3-3.2 M54.5 11.2v3.4h-3.4"}
      fill="none" stroke="var(--color-w-surface)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
    />
  </>
);

export const ConfirmMark: FC<{ kind: ConfirmMarkKind }> = memo(({ kind }) => (
  <svg width={56} height={56} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
    {kind === "warn-off" && <Triangle badge="minus" tone="warning" />}
    {kind === "warn-secret" && <Triangle badge="refresh" tone="warning" />}
    {(kind === "warn-remove" || kind === "block") && <Triangle badge="cross" tone="danger" />}
    {kind === "signout" && (
      <>
        <circle cx="30" cy="35" r="27" fill="var(--color-w-accent-soft)" />
        <rect x="14" y="16" width="22" height="36" rx="3" fill="var(--color-w-surface)" stroke="var(--color-w-accent)" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="30" cy="35" r="2" fill="var(--color-w-accent)" />
        <path d="M38 34h17 M49 28l6 6-6 6" fill="none" stroke="var(--color-w-accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
    {kind === "admin-shield" && (
      <>
        <circle cx="30" cy="35" r="27" fill="var(--color-w-accent-soft)" />
        <path d="M30 12l17 6v12c0 11-7.5 19-17 23-9.5-4-17-12-17-23V18z" fill="var(--color-w-surface)" stroke="var(--color-w-accent)" strokeWidth="3" strokeLinejoin="round" />
        <rect x="23" y="29" width="14" height="11" rx="2" fill="var(--color-w-accent)" />
        <path d="M26 29v-3a4 4 0 0 1 8 0v3" fill="none" stroke="var(--color-w-accent)" strokeWidth="2.6" />
      </>
    )}
    {kind === "admin-remove" && (
      <>
        <circle cx="30" cy="35" r="27" fill="var(--color-w-danger-soft)" />
        <circle cx="27" cy="25" r="8" fill="var(--color-w-surface)" stroke="var(--color-w-danger)" strokeWidth="3" />
        <path d="M12 50c0-9 7-15 15-15s15 6 15 15" fill="var(--color-w-surface)" stroke="var(--color-w-danger)" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="48" cy="18" r="11" fill="var(--color-w-danger)" stroke="var(--color-w-surface)" strokeWidth="2.5" />
        <path d="M43.5 18h9" stroke="var(--color-w-surface)" strokeWidth="3" strokeLinecap="round" />
      </>
    )}
  </svg>
));
