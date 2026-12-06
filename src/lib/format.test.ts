import { formatAgo, formatLeft, formatLifetime } from './format';

describe('format', () => {
  it('lifetime', () => {
    expect(formatLifetime(15)).toBe('15 minutes');
    expect(formatLifetime(60)).toBe('1 hour');
    expect(formatLifetime(1440)).toBe('24 hours');
  });
  it('left and ago', () => {
    expect(formatLeft(1_000_000 + 42 * 60_000, 1_000_000)).toBe('in 42 min');
    expect(formatAgo(null)).toBe('—');
    expect(formatAgo(0, 8 * 60_000)).toBe('8 min ago');
  });
});
