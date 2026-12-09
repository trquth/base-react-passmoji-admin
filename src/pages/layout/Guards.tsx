import { memo, type FC, type ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { PagePaths } from "~/constants/app-constants";
import { useSignedIn } from "~/hooks/auth/use-signed-in";
import { useCurrentAdmin } from "~/hooks/auth/use-current-admin";
import { WSkeleton } from "@/components/common/feedback";
import { CantOpenPage } from "./CantOpenPage";

/** A visitor without a session goes to /login and comes back to the page they wanted (unless they signed out themselves) */
export const RequireAuth: FC = memo(() => {
  const { signedIn, byAdmin } = useSignedIn();
  const location = useLocation();
  if (!signedIn) return <Navigate to={PagePaths.LOGIN} replace state={byAdmin ? undefined : { from: location.pathname + location.search }} />;
  return <Outlet />;
});

/** The admin sign-in page sends a signed-in admin on; the end-user sign-in (`?app=`) is never redirected */
export const RedirectIfSignedIn: FC<{ children: ReactNode }> = memo(({ children }) => {
  const { signedIn } = useSignedIn();
  const location = useLocation();
  const isEndUser = new URLSearchParams(location.search).has("app");
  const from = (location.state as { from?: string } | null)?.from;
  if (signedIn && !isEndUser) return <Navigate to={from ?? PagePaths.USERS} replace />;
  return <>{children}</>;
});

/** Apps, Security and Settings are for Owners: an Admin sees "You can't open this page" and the page's routes are never called */
export const RequireOwner: FC<{ children: ReactNode }> = memo(({ children }) => {
  const { role, roleBlocked } = useCurrentAdmin();
  if (role === null && !roleBlocked) return <div className="p-8"><WSkeleton className="h-8 w-48" /></div>;
  if (role === "admin" || roleBlocked) return <CantOpenPage />;
  return <>{children}</>;
});
