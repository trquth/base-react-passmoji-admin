import { describe, expect, it } from "vitest";
import { ColorSchema as C } from "../app-colors";

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe("contrast", () => {
  it.each([
    ["white on accent", C.SURFACE, C.ACCENT],
    ["ink on surface", C.INK, C.SURFACE],
    ["muted on surface", C.MUTED, C.SURFACE],
    ["muted on ground", C.MUTED, C.GROUND],
    ["ink soft on surface", C.INK_SOFT, C.SURFACE],
    ["success on soft", C.SUCCESS, C.SUCCESS_SOFT],
    ["warning on soft", C.WARNING, C.WARNING_SOFT],
    ["danger on soft", C.DANGER, C.DANGER_SOFT],
    ["accent on soft", C.ACCENT, C.ACCENT_SOFT],
    ["sidebar text on deep", C.SIDEBAR_TEXT, C.ACCENT_DEEP],
    ["sidebar muted on deep", C.SIDEBAR_MUTED, C.ACCENT_DEEP],
    ["white on danger", C.SURFACE, C.DANGER],
  ])("%s is at least 4.5:1", (_n, fg, bg) => {
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
