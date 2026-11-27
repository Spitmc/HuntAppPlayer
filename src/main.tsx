import "./css/style.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Router } from "wouter";
import App from "./App.tsx";

const rootElement = document.getElementById("root");

if (rootElement === null) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <div className="min-h-dvh bg-accent/50">
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[color-mix(in_srgb,var(--color-accent)_25%,white)] shadow-xl md:border-x md:border-secondary/20">
        {/* "/" in development, "/app/" in production (see vite.config.ts), without the last slash */}
        <Router base={import.meta.env.BASE_URL.replace(/\/$/u, "")}>
          <App />
        </Router>
      </div>
    </div>
  </StrictMode>,
);
