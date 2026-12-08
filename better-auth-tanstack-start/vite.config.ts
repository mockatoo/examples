import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
	// Vite reads .env only at build time, so bake MOCKATOO_FORCE into the
	// server bundle; the runtime secret stays in process.env.
	const { MOCKATOO_FORCE } = loadEnv(mode, process.cwd(), "");
	return {
		define: {
			__MOCKATOO_FORCE__: JSON.stringify(MOCKATOO_FORCE === "true"),
		},
		plugins: [tanstackStart(), viteReact(), nitro()],
	};
});
