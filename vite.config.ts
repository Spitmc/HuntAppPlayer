import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ command, mode }) => {
  const { VITE_BACKEND_URL: backendUrl } = loadEnv(
    mode,
    import.meta.dirname,
    "VITE_",
  );

  // No default value: a production build must never point to the development back-end
  if (typeof backendUrl !== "string" || backendUrl === "") {
    throw new Error(
      `VITE_BACKEND_URL is missing for the "${mode}" mode (see .env.${mode}).`,
    );
  }

  return {
    // In production, the Symfony design site uses the root of the domain
    base: command === "build" ? "/app/" : "/",
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
    ],
    server: {
      proxy: {
        "/api": {
          changeOrigin: true,
          secure: false,
          target: backendUrl,
        },
      },
    },
  };
});
