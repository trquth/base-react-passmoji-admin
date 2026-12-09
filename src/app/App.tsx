import { memo, type FC } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import { ErrorBoundary } from "react-error-boundary";

// Placeholder: pages and guards arrive with feat-app-shell, feat-passcode-login and feat-admin-auth
const router = createBrowserRouter([{ path: "*", element: <main>Passmoji Admin</main> }]);

export const App: FC = memo(() => {
  return (
    <ErrorBoundary fallback={<p role="alert">Something went wrong.</p>} onReset={() => window.location.reload()}>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
});
