export interface AdminDto { id: string; name: string; email: string; role: "owner" | "admin" }
export interface AdminSignInResponseDto { accessToken: string; expiresIn: number; admin: AdminDto }
export interface AppSignInResponseDto { redirectUri: string; message: string; user: { id: string; name?: string; email?: string } }
export interface HealthResponseDto { status: "ok"; version: string; db: "up" | "down" }
