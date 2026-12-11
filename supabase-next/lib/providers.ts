// Your app would switch on NODE_ENV, so production uses the real providers:
//   const useMock = process.env.NODE_ENV !== "production";
// This demo's tests run a production build, where NODE_ENV is "production",
// so its committed .env sets MOCKATOO_FORCE=true.
// Delete that line from .env before you ship.
const useMock =
	process.env.NODE_ENV !== "production" ||
	process.env.MOCKATOO_FORCE === "true";
// `mockatoo supabase init` (run by `pnpm supabase:providers`) creates the
// custom providers.

export const providers = [
	{
		name: "Google",
		id: useMock ? "custom:mockatoo-google" : "google",
		logo: "google",
	},
	{
		name: "Microsoft",
		id: useMock ? "custom:mockatoo-microsoft" : "azure",
		logo: "microsoft-entra-id",
	},
	{
		name: "Apple",
		id: useMock ? "custom:mockatoo-apple" : "apple",
		logo: "apple",
	},
] as const;
