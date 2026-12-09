import { describe, expect, it } from "vitest";
import { BAD_IP, IpService } from "../ip.service";
import type { IpModel } from "~/models/security/ip.model";

const NOW = Date.UTC(2026, 11, 9, 10, 0, 0);
const ip = (over: Partial<IpModel>): IpModel => ({ ip: "1.2.3.4", state: "watch", fails: 3, limit: 5, lastAttemptAt: null, apps: [], note: "", blockedUntil: null, ...over });

describe("IpService", () => {
  it.each(["203.0.113.10", "2001:db8::1", "::1"])("accepts %s", (v) => expect(IpService.validateIp(v)).toBeNull());
  it.each(["300.1.2.3", "abc", "", "1.2.3"])("refuses %s", (v) => expect(IpService.validateIp(v)).toBe(BAD_IP));
  it("words each status", () => {
    expect(IpService.statusLook(ip({}), NOW)).toEqual({ label: "Watching · 3 of 5", tone: "warning" });
    expect(IpService.statusLook(ip({ state: "temp", blockedUntil: new Date(NOW + 12 * 60_000) }), NOW)).toEqual({ label: "Blocked · 12 min left", tone: "danger" });
    expect(IpService.statusLook(ip({ state: "perm" }), NOW).label).toBe("Blocked permanently");
    expect(IpService.statusLook(ip({ state: "trusted" }), NOW).tone).toBe("success");
  });
  it("words the last attempt", () => {
    expect(IpService.lastText(new Date(NOW - 2 * 60_000), NOW)).toBe("2 min ago");
    expect(IpService.lastText(new Date(NOW - 60 * 60_000), NOW)).toBe("1 hour ago");
    expect(IpService.lastText(null, NOW)).toBe("—");
  });
  it("offers only the actions of each state", () => {
    const labels = (s: IpModel["state"]) => IpService.actions(ip({ state: s })).map((a) => a.label);
    expect(labels("watch")).toEqual(["Trust", "Block"]);
    expect(labels("temp")).toEqual(["Unblock", "Block permanently"]);
    expect(labels("perm")).toEqual(["Unblock"]);
    expect(labels("trusted")).toEqual(["Remove trust"]);
  });
});
