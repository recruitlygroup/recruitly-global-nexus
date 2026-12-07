import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import blogIndex from "./vite-plugins/blogIndex";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), blogIndex()],
  build: {
    rollupOptions: {
      output: {
        // Split third-party code into stable chunks. They change rarely, so returning visitors keep them cached
        // across deploys (only the small app chunks re-download), and the browser fetches them in parallel.
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|@remix-run)\//.test(id)) return "vendor-react";
          if (id.includes("node_modules/@supabase/") || id.includes("node_modules/iceberg-js")) return "vendor-supabase";
          if (/node_modules\/(@radix-ui|@floating-ui|react-remove-scroll|sonner|aria-hidden|tailwind-merge|class-variance-authority)\//.test(id)) return "vendor-ui";
          if (id.includes("node_modules/@tanstack/")) return "vendor-query";
          return undefined;
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
