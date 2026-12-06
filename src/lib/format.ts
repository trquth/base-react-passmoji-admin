export const SOON_MIN = 10;

export function formatLifetime(min: number): string {
  if (min === 1440) return '24 hours';
  if (min === 60) return '1 hour';
  if (min % 60 === 0) return `${min / 60} hours`;
  return `${min} minutes`;
}

export function minutesLeft(until: number, now = Date.now()): number {
  return Math.max(0, Math.ceil((until - now) / 60_000));
}

export function formatLeft(until: number, now = Date.now()): string {
  return `in ${minutesLeft(until, now)} min`;
}

export function formatAgo(at: number | null, now = Date.now()): string {
  if (at === null) return '—';
  const m = Math.max(0, Math.round((now - at) / 60_000));
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}
