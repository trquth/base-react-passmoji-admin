const MIN = 60_000;

/** "Now", "2 days ago", "Never" */
export function lastSignInText(at: Date | null, now = Date.now()): string {
  if (!at) return "Never";
  const minutes = Math.floor((now - at.getTime()) / MIN);
  if (minutes < 1) return "Now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}
