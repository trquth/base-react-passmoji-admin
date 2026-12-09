import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { AxiosError } from "axios";
import { describe, expect, it, vi } from "vitest";
import ApiBase, { NETWORK_MESSAGE } from "../api-base";

function api(reply: (c: InternalAxiosRequestConfig) => { status: number; data?: unknown; headers?: Record<string, string> } | "network", extra: Partial<ConstructorParameters<typeof ApiBase>[0]> = {}) {
  const adapter: AxiosAdapter = async (config) => {
    const r = reply(config);
    if (r === "network") throw new AxiosError("Network Error", "ERR_NETWORK", config, {});
    const res = { status: r.status, statusText: "", data: r.data, headers: r.headers ?? {}, config, request: {} } as AxiosResponse;
    if (r.status >= 400) throw new AxiosError("fail", "ERR_BAD_RESPONSE", config, {}, res);
    return res;
  };
  const base = new ApiBase({ baseURL: "/api", ...extra });
  base.axiosInstance.defaults.adapter = adapter;
  return base;
}

describe("ApiBase", () => {
  it("returns data from the success envelope", async () => {
    const base = api(() => ({ status: 200, data: { success: true, data: { tokenLifetime: "1h" }, message: "OK", timestamp: "" } }));
    expect((await base.request("GET", "/admin/settings")).data).toEqual({ tokenLifetime: "1h" });
  });
  it("accepts a 204", async () => {
    const base = api(() => ({ status: 204 }));
    expect((await base.request("DELETE", "/x")).data).toBeUndefined();
  });
  it("maps a failure to code, message, details and attemptsLeft", async () => {
    const base = api(() => ({ status: 401, data: { success: false, error: { code: "INVALID_CREDENTIALS", message: "Nope.", attemptsLeft: 2 } } }));
    await expect(base.request("POST", "/auth/admin/signin")).rejects.toMatchObject({ code: "INVALID_CREDENTIALS", message: "Nope.", attemptsLeft: 2, status: 401 });
  });
  it("maps a code-less 502 HTML answer to INTERNAL_ERROR, not NETWORK", async () => {
    const base = api(() => ({ status: 502, data: "<html>" }));
    await expect(base.request("GET", "/x")).rejects.toMatchObject({ code: "INTERNAL_ERROR", message: "Something went wrong." });
  });
  it("maps an empty 404 to NOT_FOUND", async () => {
    const base = api(() => ({ status: 404 }));
    await expect(base.request("GET", "/x")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
  it("uses NETWORK only when nothing answered", async () => {
    const base = api(() => "network");
    await expect(base.request("GET", "/x")).rejects.toMatchObject({ code: "NETWORK", message: NETWORK_MESSAGE });
  });
  it("reads the wait from the body, then the header, and null as permanent", async () => {
    const wait = (data: unknown, headers?: Record<string, string>) => api(() => ({ status: 429, data, headers })).request("POST", "/x").catch((e) => e.retryAfterSeconds);
    expect(await wait({ success: false, error: { code: "TOO_MANY_ATTEMPTS", message: "m", retryAfterSeconds: 700 } }, { "retry-after": "5" })).toBe(700);
    expect(await wait({ success: false, error: { code: "TOO_MANY_ATTEMPTS", message: "m" } }, { "retry-after": "120" })).toBe(120);
    expect(await wait({ success: false, error: { code: "TOO_MANY_ATTEMPTS", message: "m", retryAfterSeconds: null } }, { "retry-after": "9" })).toBeNull();
  });
  it("signs out once on 401 UNAUTHORIZED while a token exists, and never refreshes", async () => {
    const onSessionExpired = vi.fn();
    let token: string | null = "t";
    let calls = 0;
    const base = api(() => { calls++; return { status: 401, data: { success: false, error: { code: "UNAUTHORIZED", message: "Signed out." } } }; }, { getAuthToken: () => token, onSessionExpired });
    await base.request("GET", "/admin/users").catch(() => undefined);
    expect(onSessionExpired).toHaveBeenCalledWith("Signed out.");
    token = null;
    await base.request("GET", "/admin/apps").catch(() => undefined);
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
    expect(calls).toBe(2);
  });
  it("passes a wrong owner passcode (401 INVALID_CREDENTIALS) through without signing out", async () => {
    const onSessionExpired = vi.fn();
    const base = api(() => ({ status: 401, data: { success: false, error: { code: "INVALID_CREDENTIALS", message: "That passcode is not right." } } }), { getAuthToken: () => "t", onSessionExpired });
    await expect(base.request("POST", "/admin/admins")).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
    expect(onSessionExpired).not.toHaveBeenCalled();
  });
  it("keeps the session on 403 ADMIN_ROLE_REQUIRED and calls onRoleRequired", async () => {
    const onRoleRequired = vi.fn();
    const onSessionExpired = vi.fn();
    const base = api(() => ({ status: 403, data: { success: false, error: { code: "ADMIN_ROLE_REQUIRED", message: "Only the owner." } } }), { getAuthToken: () => "t", onRoleRequired, onSessionExpired });
    await expect(base.request("GET", "/admin/apps")).rejects.toMatchObject({ code: "ADMIN_ROLE_REQUIRED" });
    expect(onRoleRequired).toHaveBeenCalledOnce();
    expect(onSessionExpired).not.toHaveBeenCalled();
  });
});
