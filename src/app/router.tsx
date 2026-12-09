import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, type RouteObject } from "react-router";
import { PagePaths } from "~/constants/app-constants";
import { DashboardLayout } from "~/pages/layout/DashboardLayout";
import { RequireAuth, RedirectIfSignedIn, RequireOwner } from "~/pages/layout/Guards";
import { NotFoundPage } from "~/pages/layout/NotFoundPage";
import { ErrorPage } from "~/pages/layout/ErrorPage";
import { LoginPage } from "~/pages/login/LoginPage";
import { UsersPage } from "~/pages/users/UsersPage";
import { AppsPage } from "~/pages/apps/AppsPage";
import { SecurityPage } from "~/pages/security/SecurityPage";
import { SettingsPage } from "~/pages/settings/SettingsPage";

// Development only: not in the route list (nor the bundle) of a production build
const ComponentsPage = import.meta.env.DEV ? lazy(() => import("~/pages/dev/ComponentsPage").then((m) => ({ default: m.ComponentsPage }))) : null;
const devRoutes: RouteObject[] = ComponentsPage ? [{ path: "/_components", element: <Suspense fallback={null}><ComponentsPage /></Suspense> }] : [];

export const router = createBrowserRouter([
  ...devRoutes,
  { path: PagePaths.LOGIN, element: <RedirectIfSignedIn><LoginPage /></RedirectIfSignedIn>, errorElement: <ErrorPage /> },
  {
    element: <RequireAuth />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: PagePaths.ROOT, element: <Navigate to={PagePaths.USERS} replace /> },
          { path: PagePaths.USERS, element: <UsersPage /> },
          { path: PagePaths.APPS, element: <RequireOwner><AppsPage /></RequireOwner> },
          { path: PagePaths.SECURITY, element: <RequireOwner><SecurityPage /></RequireOwner> },
          { path: PagePaths.SETTINGS, element: <RequireOwner><SettingsPage /></RequireOwner> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);

