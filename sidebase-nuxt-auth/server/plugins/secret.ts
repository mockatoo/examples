export default defineNitroPlugin((nitroApp) => {
	if (!process.env.AUTH_SECRET) {
		throw new Error(
			"AUTH_SECRET is required. Set it in .env.local or your deployment environment.",
		);
	}
	// next-auth 4.24 ignores the origin @sidebase/nuxt-auth passes it and reads
	// x-forwarded-host and x-forwarded-proto instead, but only when it is told
	// to trust them. Without this every callback URL falls back to
	// localhost:3000. When no proxy has set the scheme, report this
	// connection's own; Vercel sets it to https.
	process.env.AUTH_TRUST_HOST = "true";
	nitroApp.hooks.hook("request", (event) => {
		event.node.req.headers["x-forwarded-proto"] ??= getRequestProtocol(event);
	});
});
