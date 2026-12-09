import { AppStorageKeys } from "~/constants/app-local-storage";
import type { SessionModel } from "~/models/auth/auth.model";
import type { ISessionRepository } from "~/repositories/types/repositories";

/** Keeps `{accessToken, expiresAt}` in sessionStorage only (closing the tab signs out); memory when storage is blocked */
export class SessionLocalRepository implements ISessionRepository {
  private memory: SessionModel | null = null;

  constructor(private readonly storage: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null = SessionLocalRepository.defaultStorage(), private readonly now: () => number = Date.now) {}

  private static defaultStorage(): Storage | null {
    try {
      return typeof sessionStorage === "undefined" ? null : sessionStorage;
    } catch {
      return null;
    }
  }

  load(): SessionModel | null {
    let session = this.memory;
    try {
      const raw = this.storage?.getItem(AppStorageKeys.SESSION);
      if (raw) session = JSON.parse(raw) as SessionModel;
    } catch {
      /* unreadable: fall back to memory */
    }
    if (!session || typeof session.accessToken !== "string" || typeof session.expiresAt !== "number" || session.expiresAt <= this.now()) {
      this.clear();
      return null;
    }
    return session;
  }

  save(session: SessionModel): void {
    this.memory = session;
    try {
      this.storage?.setItem(AppStorageKeys.SESSION, JSON.stringify(session));
    } catch {
      /* blocked: memory only */
    }
  }

  clear(): void {
    this.memory = null;
    try {
      this.storage?.removeItem(AppStorageKeys.SESSION);
    } catch {
      /* ignore */
    }
  }
}
