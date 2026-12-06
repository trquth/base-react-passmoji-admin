import { EMOJI_POOL, generateToken, isValidToken, maskToken, parseToken, randomHex } from '.';

describe('emoji-token', () => {
  it('pool has 30 distinct emojis', () => {
    expect(EMOJI_POOL).toHaveLength(30);
    expect(new Set(EMOJI_POOL).size).toBe(30);
  });
  it('generates 20 unique emojis from the pool', () => {
    for (let i = 0; i < 50; i++) expect(isValidToken(generateToken())).toBe(true);
  });
  it('masks to first 3 plus bullets', () => {
    const t = generateToken();
    expect(maskToken(t)).toBe(t.slice(0, 3).join('') + ' •••');
  });
  it('parses pasted text ignoring whitespace', () => {
    const t = generateToken();
    expect(parseToken(` ${t.join(' ')}\n`)).toEqual(t);
  });
  it('rejects duplicates and short tokens', () => {
    expect(isValidToken(['🍎'])).toBe(false);
    expect(isValidToken(Array(20).fill('🍎'))).toBe(false);
  });
  it('hex has the right length', () => expect(randomHex(16)).toMatch(/^[0-9a-f]{32}$/));
});
