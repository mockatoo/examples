import { mockatooUrl } from "./lib/mockatoo";

export default defineNuxtConfig({
	compatibilityDate: "2026-11-04",
	modules: ["@sidebase/nuxt-auth"],
	css: ["~/assets/style.css"],
	devtools: { enabled: false },
	// The origin comes from each request, so localhost, previews and the
	// production alias all work without AUTH_ORIGIN.
	auth: { provider: { type: "authjs", trustHost: true } },
	// Nuxt loads the non-secret Mockatoo settings from .env at build time.
	runtimeConfig: {
		mockatooForce: process.env.MOCKATOO_FORCE === "true",
		public: { mockatooUrl },
	},
	app: { head: { title: "NuxtAuth + Nuxt 4 | Mockatoo" } },
});
