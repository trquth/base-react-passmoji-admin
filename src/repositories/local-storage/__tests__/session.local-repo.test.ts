import { describe, expect, it } from "vitest";
import { SessionLocalRepository } from "../session.local-repo";

const fake = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m }; };

describe("SessionLocalRepository", () => {
  it("saves and loads a session", () => {
    const s = fake();
    const r = new SessionLocalRepository(s, () => 1000);
    r.save({ accessToken: "t", expiresAt: 5000 });
    expect(new SessionLocalRepository(s, () => 1000).load()).toEqual({ accessToken: "t", expiresAt: 5000 });
  });
  it("drops an expired session", () => {
    const s = fake();
    new SessionLocalRepository(s, () => 1000).save({ accessToken: "t", expiresAt: 5000 });
    expect(new SessionLocalRepository(s, () => 5000).load()).toBeNull();
    expect(s.m.size).toBe(0);
  });
  it("falls back to memory when storage throws", () => {
    const bad = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); }, removeItem: () => { throw new Error("x"); } };
    const r = new SessionLocalRepository(bad, () => 1);
    r.save({ accessToken: "t", expiresAt: 10 });
    expect(r.load()?.accessToken).toBe("t");
  });
  it("ignores junk", () => {
    const s = fake();
    s.setItem("passmoji.session", "{nope");
    expect(new SessionLocalRepository(s, () => 1).load()).toBeNull();
  });
});
