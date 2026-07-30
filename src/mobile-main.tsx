/**
 * Standalone SPA entry for Capacitor (Android / iOS).
 * Avoids TanStack Start SSR — pure client React for WebView.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppRoot } from "@/components/AppScreens";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root");

createRoot(root).render(
  <StrictMode>
    <AppRoot />
  </StrictMode>,
);
