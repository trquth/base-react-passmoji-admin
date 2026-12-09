export interface SettingsResponseDto {
  tokenLifetime: "15m" | "1h" | "24h";
  autoBlock: { attempts: 3 | 5 | 10; window: 5 | 15 | 60; block: 15 | 60 | 1440; escalate: boolean };
  sessionInactivity: "15m" | "30m" | "1h" | "never";
}
export interface AdminPasscodeResponseDto { /** One 20-emoji string */ passcode: string; message: string }
