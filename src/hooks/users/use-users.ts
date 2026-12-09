import { useMemo, useState } from "react";
import { userService } from "~/container/app.singleton";
import { useAsyncData } from "~/hooks/common/use-async-data";
import { useDebouncedValue } from "~/hooks/common/use-debounced-value";
import { useCurrentAdmin } from "~/hooks/auth/use-current-admin";
import { UserService } from "~/services/users/user.service";
import type { UserFilter, UserModel } from "~/models/users/user.model";

export interface UserRow {
  user: UserModel;
  masked: string;
  status: { label: string; tone: "success" | "warning" | "danger" | "neutral" };
  expires: string;
  canRevoke: boolean;
  generateLabel: "Generate token" | "New token";
}

/** The Users list: server filter and search (250 ms after typing), app names, masked tokens */
export function useUsers() {
  const [filter, setFilter] = useState<UserFilter>("all");
  const [query, setQuery] = useState("");
  const q = useDebouncedValue(query.trim(), 250);
  const { role, isOwner } = useCurrentAdmin();

  const list = useAsyncData("Users", () => userService.list(filter, q), [filter, q]);
  const options = useAsyncData("AppOptions", () => userService.appOptions(), []);
  const masks = useAsyncData("TokenLog", () => userService.maskedTokens(isOwner), [isOwner, role]);

  const rows: UserRow[] = useMemo(
    () =>
      (list.data?.items ?? []).map((user) => ({
        user,
        masked: UserService.maskedFor(user, masks.data ?? new Map(), role === "admin"),
        status: UserService.statusLook(user.state),
        expires: user.state === "active" ? UserService.expiryText(user.expiresAt) : "—",
        canRevoke: user.state === "active",
        generateLabel: user.state === "active" ? "New token" : "Generate token",
      })),
    [list.data, masks.data, role],
  );

  const reload = () => {
    list.reload();
    masks.reload();
  };
  const clear = () => {
    setQuery("");
    setFilter("all");
  };

  return { filter, setFilter, query, setQuery, clear, rows, counts: list.data?.counts, loading: list.loading && !list.data, error: list.error, reload, appOptions: options.data ?? [] };
}
