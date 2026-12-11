import nextEnv from "@next/env";
import { defineConfig } from "@playwright/test";

// The tag specs read MOCKATOO_TEST_EMAIL and MOCKATOO_TEST_PASSWORD from .env.local.
nextEnv.loadEnvConfig(process.cwd());
const localURL = `http://localhost:${process.env.PORT || "3000"}`;

export default defineConfig({
	testDir: "./tests",
	// Every example signs in through one shared mock account and client, and
	// a new X authorization ends the user's earlier X tokens, so parallel
	// example runs can invalidate each other's X token mid-sign-in. Retry.
	retries: process.env.CI ? 2 : 0,
	use: { baseURL: localURL },
	webServer: {
		command: "pnpm build && pnpm start",
		url: localURL,
		reuseExistingServer: !process.env.CI,
		timeout: 120000,
	},
});
