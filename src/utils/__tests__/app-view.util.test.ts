import { describe, expect, it } from "vitest";
import { platformLabel } from "../app-view.util";

describe("platformLabel", () => {
  it("says All platforms for all four", () => expect(platformLabel(["Android", "iOS", "Web", "macOS app"])).toBe("All platforms"));
  it("joins the picked ones in the design's order", () => expect(platformLabel(["Web", "macOS app"])).toBe("macOS app · Web"));
  it("shows one as it is", () => expect(platformLabel(["iOS"])).toBe("iOS"));
});
