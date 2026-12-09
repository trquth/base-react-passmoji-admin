import { describe, expect, it } from "vitest";
import { SettingsService } from "../settings.service";

describe("SettingsService", () => {
  it("states the default rules", () => {
    expect(SettingsService.rulesSentence({ attempts: 5, window: 15, block: 15, escalate: true })).toBe(
      "Auto-block: after 5 failed attempts within 15 minutes, an IP is blocked for 15 minutes, doubling each time it happens again.",
    );
  });
  it("states changed rules without doubling", () => {
    expect(SettingsService.rulesSentence({ attempts: 3, window: 60, block: 1440, escalate: false })).toBe("Auto-block: after 3 failed attempts within 1 hour, an IP is blocked for 24 hours.");
  });
  it("sees a change", () => {
    const a = { attempts: 5, window: 15, block: 15, escalate: true } as const;
    expect(SettingsService.autoBlockDirty(a, { ...a })).toBe(false);
    expect(SettingsService.autoBlockDirty(a, { ...a, escalate: false })).toBe(true);
  });
});
