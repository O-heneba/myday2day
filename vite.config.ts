import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }

  if (process.env["SUPABASE_URL"] === undefined && env["VITE_SUPABASE_URL"]) {
    process.env["SUPABASE_URL"] = env["VITE_SUPABASE_URL"];
  }
  if (
    process.env["SUPABASE_PUBLISHABLE_KEY"] === undefined &&
    env["VITE_SUPABASE_PUBLISHABLE_KEY"]
  ) {
    process.env["SUPABASE_PUBLISHABLE_KEY"] = env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  }

  return {
    plugins: [
      tanstackStart({
        server: { entry: "server" },
      }),
      nitro({ preset: "vercel" }),
      tailwindcss(),
      react(),
    ],
    resolve: {
      dedupe: ["react", "react-dom"],
      tsconfigPaths: true,
    },
  };
});
