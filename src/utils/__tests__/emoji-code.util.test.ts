import { describe, expect, it } from "vitest";
import { EMOJI_SET, EmojiCodeUtil } from "../emoji-code.util";

const twenty = EMOJI_SET.slice(0, 20);

describe("EmojiCodeUtil", () => {
  it("accepts 20 distinct emojis, with spaces and VS16", () => {
    const r = EmojiCodeUtil.parse(twenty.join(" ") + "️");
    expect(r.ok && r.emojis).toEqual([...twenty]);
  });
  it("rejects 19 emojis", () => {
    const r = EmojiCodeUtil.parse(twenty.slice(0, 19).join(""));
    expect(r.ok).toBe(false);
  });
  it("rejects a repeat", () => {
    const r = EmojiCodeUtil.parse([...twenty.slice(0, 19), twenty[0]].join(""));
    expect(!r.ok && r.message).toMatch(/once/);
  });
  it("rejects an emoji outside the set", () => {
    const r = EmojiCodeUtil.parse([...twenty.slice(0, 19), "🦄"].join(""));
    expect(!r.ok && r.message).toMatch(/30 emojis/);
  });
  it("masks to three", () => {
    expect(EmojiCodeUtil.mask([...twenty])).toBe("🍎🍌🍇 •••");
  });
});
