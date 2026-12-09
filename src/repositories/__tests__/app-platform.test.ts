import { describe, expect, it } from "vitest";
import type ApiBase from "~/api/core/api-base";
import { AppRepository } from "../api/app.repo";

describe("AppRepository.create (platform is one value on the API)", () => {
  it("sends the first picked platform in the design's order", async () => {
    let body: Record<string, unknown> | undefined;
    const api = { request: async (_m: string, _p: string, b?: Record<string, unknown>) => { body = b; return { data: undefined }; } } as unknown as ApiBase;
    await new AppRepository(api).create({ name: "n", platforms: ["Android", "Web"], redirectUri: "https://x.io/cb", scopes: ["profile"] }).catch(() => undefined);
    expect(body?.platform).toBe("Web");
    expect(body).not.toHaveProperty("platforms");
  });
});
