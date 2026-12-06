import { isSafeRedirect, isValidEmail, isValidIp } from './validate';

describe('validate', () => {
  it('redirects', () => {
    expect(isSafeRedirect('http://flashcards.local/callback')).toBe(false);
    expect(isSafeRedirect('https://app.example.com/cb')).toBe(true);
    expect(isSafeRedirect('dicto://callback')).toBe(true);
    expect(isSafeRedirect('javascript://x')).toBe(false);
    expect(isSafeRedirect('nonsense')).toBe(false);
  });
  it('email', () => {
    expect(isValidEmail('bao.ngo@example')).toBe(false);
    expect(isValidEmail('bao.ngo@example.com')).toBe(true);
  });
  it('ip', () => {
    expect(isValidIp('203.0.113.10')).toBe(true);
    expect(isValidIp('2001:db8::1')).toBe(true);
    expect(isValidIp('999.1.1.1')).toBe(false);
    expect(isValidIp('hello')).toBe(false);
  });
});
