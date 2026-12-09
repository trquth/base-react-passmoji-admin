import { memo, type FC } from "react";
import { RouterProvider } from "react-router";
import { ErrorBoundary } from "react-error-boundary";
import { router } from "./router";
import { ErrorPage } from "~/pages/layout/ErrorPage";
import { AppToaster } from "@/components/common/toast";
import { LoadingHost } from "@/components/common/modal";

export const App: FC = memo(() => (
  <ErrorBoundary fallback={<ErrorPage />}>
    <RouterProvider router={router} />
    <AppToaster />
    <LoadingHost />
  </ErrorBoundary>
));
