import type { AdminRole } from "~/models/auth/auth.model";

export interface AdminAccountModel { id: string; name: string; email: string; role: AdminRole; lastSignInAt: Date | null; you: boolean }
export interface NewAdminInput { name: string; email: string; role: AdminRole; ownerPasscode: string }
/** The passcode is returned once */
export interface CreatedAdminModel { admin: AdminAccountModel; passcode: string[] }
