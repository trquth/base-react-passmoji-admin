import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "~/styles/globals.css";
import { App } from "./App";
import { restoreSession } from "./bootstrap";

restoreSession();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
