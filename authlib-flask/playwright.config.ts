import { defineConfig } from "@playwright/test";

const deployedURL = process.env.PLAYWRIGHT_BASE_URL;
const port = process.env.PORT || "3000";
const localURL = `http://localhost:${port}`;

export default defineConfig({
	testDir: "./tests",
	// Every example signs in through one shared mock account and client, and
	// a new X authorization ends the user's earlier X tokens, so parallel
	// example runs can invalidate each other's X token mid-sign-in. Retry.
	retries: process.env.CI ? 2 : 0,
	use: { baseURL: deployedURL || localURL },
	webServer: deployedURL
		? undefined
		: {
				command: "pnpm build && pnpm start",
				url: localURL,
				timeout: 120000,
			},
});
