import type { TokenLifetime } from "~/models/users/user.model";

export type Inactivity = "15m" | "30m" | "1h" | "never";
export interface AutoBlockModel { attempts: 3 | 5 | 10; window: 5 | 15 | 60; block: 15 | 60 | 1440; escalate: boolean }
export interface SettingsModel { tokenLifetime: TokenLifetime; autoBlock: AutoBlockModel; sessionInactivity: Inactivity }
