/** The 30 emojis a token or passcode is made of (fixed order, same as the API) */
export const EMOJI_SET = ["🍎", "🍌", "🍇", "🍉", "🍒", "🍋", "🥕", "🌽", "🍄", "🌵", "🌻", "🌙", "⭐", "🌞", "💧", "🧊", "🔥", "🌈", "⚡", "🎈", "🎁", "🎵", "🔔", "🔑", "⚓", "🚀", "🚲", "🐱", "🐶", "🐢"] as const;
export const CODE_LENGTH = 20;

export type EmojiCodeResult = { ok: true; emojis: string[] } | { ok: false; message: string };

const segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;

export class EmojiCodeUtil {
  /** Splits by grapheme, ignoring spaces and the VS16 selector, as the API does */
  static split(input: string): string[] {
    const clean = input.replace(/[\s️]/g, "");
    return segmenter ? Array.from(segmenter.segment(clean), (s) => s.segment) : Array.from(clean);
  }

  /** Checks a typed passcode: exactly 20 distinct emojis from the set */
  static parse(input: string): EmojiCodeResult {
    const emojis = EmojiCodeUtil.split(input);
    if (emojis.length === 0) return { ok: false, message: "Enter your passcode." };
    if (emojis.some((e) => !(EMOJI_SET as readonly string[]).includes(e))) return { ok: false, message: "Use only the 30 emojis from your passcode." };
    if (new Set(emojis).size !== emojis.length) return { ok: false, message: "Each emoji is used once in a passcode." };
    if (emojis.length !== CODE_LENGTH) return { ok: false, message: `A passcode has ${CODE_LENGTH} emojis. You entered ${emojis.length}.` };
    return { ok: true, emojis };
  }

  /** "🚀🍉🔑 •••" : first three shown */
  static mask(emojis: string[]): string {
    return `${emojis.slice(0, 3).join("")} •••`;
  }
}
