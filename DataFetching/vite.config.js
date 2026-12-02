import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({ plugins: [react()], build: { rollupOptions: { input: {
    fetch: "fetch.html", swr: "swr.html", tanstack: "tanstack.html", "tanstack-stale": "tanstack-stale.html" } } } });
