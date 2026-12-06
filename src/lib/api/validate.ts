const IPV4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
const IPV6 = /^[0-9a-fA-F:]+$/;

export function isValidIp(v: string): boolean {
  const s = v.trim();
  if (IPV4.test(s)) return true;
  return s.includes(':') && s.split(':').length >= 3 && s.split(':').length <= 8 && IPV6.test(s);
}

export function isValidEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

/** https:// or an app custom scheme such as dicto://; plain http:// is rejected. */
export function isSafeRedirect(v: string): boolean {
  const s = v.trim();
  if (/^http:\/\//i.test(s)) return false;
  if (/^https:\/\/[^\s/]+/i.test(s)) return true;
  return /^[a-z][a-z0-9+.-]*:\/\/\S+$/i.test(s) && !/^(javascript|data|file):/i.test(s);
}
