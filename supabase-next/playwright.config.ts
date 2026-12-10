import { execFileSync } from "node:child_process";
import { defineConfig } from "@playwright/test";

const localURL = `http://localhost:${process.env.PORT || "3000"}`;

let status: Record<string, string>;
try {
	status = JSON.parse(
		execFileSync("pnpm", ["exec", "supabase", "status", "-o", "json"], {
			encoding: "utf8",
		}),
	) as Record<string, string>;
} catch {
	throw new Error("Start the local Supabase stack first: pnpm supabase:start");
}

export default defineConfig({
	testDir: "./tests",
	use: { baseURL: localURL },
	webServer: {
		command: "pnpm build && pnpm start",
		url: localURL,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
		env: {
			NEXT_PUBLIC_SUPABASE_URL: status.API_URL,
			NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
				status.PUBLISHABLE_KEY ?? status.ANON_KEY,
		},
	},
});
