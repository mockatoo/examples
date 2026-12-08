import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

export default defineConfig({
	// Vite reads .env only at build time, so expose MOCKATOO_FORCE to
	// import.meta.env, where the build inlines it.
	envPrefix: ["VITE_", "MOCKATOO_FORCE"],
	plugins: [tanstackStart(), nitro(), viteReact()],
});
