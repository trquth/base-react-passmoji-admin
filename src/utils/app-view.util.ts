import type { AppScope } from "~/models/apps/app.model";

export const scopeLabel = (scope: AppScope): string => (scope === "profile" ? "Basic profile" : "Email");
export const appLetter = (name: string): string => name.trim().charAt(0).toUpperCase() || "A";
