import { useEffect } from "react";
import { useAuthStore } from "~/stores/auth/auth.store";
import { showToast } from "@/components/common/toast";

/** Shows the sign-out notice (signed out by the API, or by the admin) once on the sign-in page */
export function useAuthNotice() {
  const notice = useAuthStore((s) => s.notice);
  useEffect(() => {
    if (!notice) return;
    showToast(notice);
    useAuthStore.getState().clearNotice();
  }, [notice]);
}
