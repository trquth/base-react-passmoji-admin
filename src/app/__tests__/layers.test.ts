import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(import.meta.dirname, "../..");
/** Views talk to hooks only: never to services, repositories or the container (docs/ai-rules/architecture.md) */
const FORBIDDEN = /from\s+["'](?:~\/|@\/|(?:\.\.\/)+)(services|repositories|container)\//g;

function sources(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sources(full);
    return /\.tsx?$/.test(name) ? [full] : [];
  });
}

describe("layers", () => {
  it.each(["pages", "components"])("%s import no service, repository or container", (folder) => {
    const offenders = sources(path.join(SRC, folder)).flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(FORBIDDEN)].map((m) => `${path.relative(SRC, file)}: ${m[1]}`),
    );
    expect(offenders).toEqual([]);
  });
});
