import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const walk = (d: string): string[] =>
  readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));

describe('design-system: no color literals outside tokens.css', () => {
  it('has no hex colors in styles or components', () => {
    const files = walk('src').filter((f) => /\.(css|tsx?)$/.test(f) && !f.endsWith('tokens.css') && !/\.test\./.test(f));
    const hits = files.flatMap((f) => (readFileSync(f, 'utf8').match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).map((m) => `${f}: ${m}`));
    expect(hits).toEqual([]);
  });
});
