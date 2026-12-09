import { memo, useEffect, type FC } from "react";
import { Outlet, useLocation } from "react-router";
import { DashboardSidebar } from "./DashboardSidebar";
import { useAuthStore } from "~/stores/auth/auth.store";

export const DashboardLayout: FC = memo(() => {
  const { pathname } = useLocation();
  // A 403 belongs to the page that got it
  useEffect(() => useAuthStore.getState().setRoleBlocked(false), [pathname]);
  return (
    <div className="flex min-h-screen max-[760px]:flex-col">
      <DashboardSidebar />
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
});
