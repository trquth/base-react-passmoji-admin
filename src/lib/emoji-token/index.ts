export const EMOJI_POOL = [
  '🍎', '🍌', '🍇', '🍉', '🍒', '🍋', '🥕', '🌽', '🍄', '🌵',
  '🌻', '🌙', '⭐', '🌞', '💧', '🧊', '🔥', '🌈', '⚡', '🎈',
  '🎁', '🎵', '🔔', '🔑', '⚓', '🚀', '🚲', '🐱', '🐶', '🐢',
] as const;

export const TOKEN_LENGTH = 20;

/** 20 distinct emojis from the pool, Fisher-Yates with crypto randomness. */
export function generateToken(): string[] {
  const pool: string[] = [...EMOJI_POOL];
  const r = new Uint32Array(TOKEN_LENGTH);
  crypto.getRandomValues(r);
  for (let i = 0; i < TOKEN_LENGTH; i++) {
    const j = i + (r[i] % (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, TOKEN_LENGTH);
}

export const joinToken = (t: string[]): string => t.join('');

/** Split a pasted string into emojis, dropping whitespace. */
export function parseToken(input: string): string[] {
  return Array.from(input.replace(/\s/g, ''));
}

export function isValidToken(t: string[]): boolean {
  return t.length === TOKEN_LENGTH && new Set(t).size === TOKEN_LENGTH && t.every((e) => (EMOJI_POOL as readonly string[]).includes(e));
}

/** First 3 emojis then "•••" (list display). */
export function maskToken(t: string[]): string {
  return t.slice(0, 3).join('') + ' •••';
}

/** crypto-random lowercase hex string of `bytes` bytes. */
export function randomHex(bytes: number): string {
  const b = new Uint8Array(bytes);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}
