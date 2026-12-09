import type { IAdminRepository } from "~/repositories/types/repositories";
import type { AdminAccountModel, NewAdminInput } from "~/models/admins/admin-account.model";
import { LoginViewUtil } from "~/utils/login-view.util";

export class AdminService {
  constructor(private readonly admins: IAdminRepository) {}

  /** The first problem, in the design's order, or null */
  static validateNewAdmin(input: { name: string; email: string }, existing: AdminAccountModel[]): string | null {
    if (!input.name.trim()) return "Enter a name.";
    if (!LoginViewUtil.isEmail(input.email)) return "Enter a valid email address.";
    if (existing.some((a) => a.email.toLowerCase() === input.email.trim().toLowerCase())) return "This email is already an admin.";
    return null;
  }

  list() {
    return this.admins.list();
  }
  add(input: NewAdminInput, signal?: AbortSignal) {
    return this.admins.add({ ...input, name: input.name.trim(), email: input.email.trim() }, { signal });
  }
  sendPasscode(id: string, signal?: AbortSignal) {
    return this.admins.sendPasscode(id, { signal });
  }
  remove(id: string, ownerPasscode: string, signal?: AbortSignal) {
    return this.admins.remove(id, ownerPasscode, { signal });
  }
}
