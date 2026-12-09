import { APP_PLATFORMS, type AppPlatform, type AppScope } from "~/models/apps/app.model";

export const scopeLabel = (scope: AppScope): string => (scope === "profile" ? "Basic profile" : "Email");
export const appLetter = (name: string): string => name.trim().charAt(0).toUpperCase() || "A";

/** "All platforms" when all four are picked, else the picked ones in the design's order joined with " · " */
export const platformLabel = (platforms: AppPlatform[]): string =>
  APP_PLATFORMS.every((p) => platforms.includes(p)) ? "All platforms" : APP_PLATFORMS.filter((p) => platforms.includes(p)).join(" · ");
