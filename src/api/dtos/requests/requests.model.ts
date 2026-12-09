export interface AdminSignInRequestDto { email: string; passcode: string }
export interface AppSignInRequestDto { clientId: string; email: string; passcode: string }
export interface CreateUserRequestDto { name: string; email: string; appIds: string[]; sendToken?: boolean; channel?: "email" | "inapp" }
export interface CreateAppRequestDto { name: string; platform: string; redirectUri: string; scopes: string[] }
export interface TrustIpRequestDto { ip: string; note?: string }
export interface AutoBlockRequestDto { attempts: number; window: number; block: number; escalate: boolean }
export interface CreateAdminRequestDto { name: string; email: string; role: "owner" | "admin"; ownerPasscode: string }
