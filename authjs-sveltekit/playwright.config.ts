import { defineConfig, devices } from "@playwright/test";
import { loadEnv } from "vite";

Object.assign(process.env, loadEnv("development", process.cwd(), ""));

const baseURL = `https://localhost:${process.env.PORT ?? 3000}`;

export default defineConfig({
	testDir: "./tests",
	// Every example signs in through one shared mock account and client, and
	// a new X authorization ends the user's earlier X tokens, so parallel
	// example runs can invalidate each other's X token mid-sign-in. Retry.
	retries: process.env.CI ? 2 : 0,
	fullyParallel: true,
	reporter: "list",
	use: {
		baseURL,
		ignoreHTTPSErrors: true,
		trace: "retain-on-failure",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: {
		command: "pnpm build && pnpm preview",
		url: baseURL,
		env: { HTTPS: "true" },
		ignoreHTTPSErrors: true,
		reuseExistingServer: !process.env.CI,
		timeout: 180_000,
	},
});
