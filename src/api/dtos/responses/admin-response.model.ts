export interface AdminAccountDto { id: string; name: string; email: string; role: "owner" | "admin"; lastSignInAt: string | null; you: boolean }
/** The API answers the admin without `lastSignInAt` and `you`, and the passcode as one 20-emoji string */
export interface CreatedAdminResponseDto { admin: Omit<AdminAccountDto, "lastSignInAt" | "you">; passcode: string }
