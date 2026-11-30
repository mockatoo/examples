import type { AuthOptions } from "next-auth";
import AppleProvider from "next-auth/providers/apple";
import AzureADProvider, {
	type AzureADProfile,
} from "next-auth/providers/azure-ad";
import DiscordProvider from "next-auth/providers/discord";
import FacebookProvider from "next-auth/providers/facebook";
import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import LinkedInProvider, {
	type LinkedInProfile,
} from "next-auth/providers/linkedin";
import TwitterProvider from "next-auth/providers/twitter";
import { providers } from "./providers";

// NextAuth v4 ships CommonJS, so in Nitro's server build each provider import
// is the module object and the factory is on `.default`.
const factory = <T>(provider: T): T =>
	(provider as { default?: T }).default ?? provider;

const scope = (id: (typeof providers)[number]["id"]) => ({
	authorization: {
		params: { scope: providers.find((p) => p.id === id)?.scope },
	},
});
const env = (name: string) => ({
	clientId: process.env[`${name}_CLIENT_ID`] ?? "",
	clientSecret: process.env[`${name}_CLIENT_SECRET`] ?? "",
});
const client = { clientId: "mockatoo", clientSecret: "mockatoo-secret" };

// LinkedIn retired the r_liteprofile and r_emailaddress scopes that NextAuth
// v4's provider requests. Both LinkedIn and the mock use OpenID Connect.
const linkedin = (base: string) => ({
	...scope("linkedin"),
	wellKnown: `${base}/oauth/.well-known/openid-configuration`,
	idToken: true,
	// The provider's types describe the retired API's profile, not the ID token.
	profile: (claims: LinkedInProfile) => {
		const profile = claims as unknown as Record<string, string>;
		return {
			id: profile.sub ?? "",
			name: profile.name,
			email: profile.email,
			image: profile.picture,
		};
	},
});
// The provider also fetches the photo from graph.microsoft.com, which the mock
// can't stand in for; this is its profile mapping without that request.
// NextAuth v4 can't check the `common` tenant's `{tenantid}` issuer, at
// Microsoft or at the mock, so both use a single tenant.
const azure = {
	...scope("azure-ad"),
	profile: (profile: AzureADProfile) => ({
		id: profile.sub,
		name: profile.name,
		email: profile.email,
		image: null,
	}),
};

/**
 * Real providers, configured from `<PROVIDER>_CLIENT_ID` and
 * `<PROVIDER>_CLIENT_SECRET`.
 */
function realProviders() {
	return [
		factory(AppleProvider)({ ...env("APPLE"), ...scope("apple") }),
		factory(GoogleProvider)({ ...env("GOOGLE"), ...scope("google") }),
		factory(GithubProvider)({ ...env("GITHUB"), ...scope("github") }),
		// Discord sends `iss` with every sign-in, which NextAuth checks against the
		// provider's issuer.
		factory(DiscordProvider)({
			...env("DISCORD"),
			...scope("discord"),
			issuer: "https://discord.com",
		}),
		factory(FacebookProvider)({ ...env("FACEBOOK"), ...scope("facebook") }),
		factory(LinkedInProvider)({
			...env("LINKEDIN"),
			...linkedin("https://www.linkedin.com"),
		}),
		factory(AzureADProvider)({
			...env("AZURE_AD"),
			...azure,
			tenantId: process.env.AZURE_AD_TENANT_ID,
		}),
		factory(TwitterProvider)({
			...env("TWITTER"),
			...scope("twitter"),
			version: "2.0",
		}),
	];
}

/**
 * The same NextAuth providers pointed at Mockatoo. NextAuth v4 merges these
 * URLs into each provider's defaults, so its scopes, checks and profile
 * mappings stay the same, and the provider ids, so the UI doesn't change.
 */
function mockProviders(origin: string) {
	const mock = (path: string) => `${origin}/${path}`;
	const github = mock("github/api/v3");
	return [
		factory(AppleProvider)({
			...client,
			...scope("apple"),
			wellKnown: mock("apple/.well-known/openid-configuration"),
		}),
		factory(GoogleProvider)({
			...client,
			...scope("google"),
			wellKnown: mock("google/.well-known/openid-configuration"),
		}),
		factory(GithubProvider)({
			...client,
			...scope("github"),
			authorization: mock("github/login/oauth/authorize"),
			token: mock("github/login/oauth/access_token"),
			userinfo: {
				url: `${github}/user`,
				// The provider's own lookup, but its /user/emails fallback for a
				// private email is hard-coded to api.github.com.
				async request({ client, tokens }) {
					const profile = await client.userinfo(tokens.access_token ?? "");
					if (!profile.email) {
						const res = await fetch(`${github}/user/emails`, {
							headers: { Authorization: `token ${tokens.access_token}` },
						});
						if (res.ok) {
							const emails: { email: string; primary: boolean }[] =
								await res.json();
							profile.email = (
								emails.find((e) => e.primary) ?? emails[0]
							)?.email;
						}
					}
					return profile;
				},
			},
		}),
		factory(DiscordProvider)({
			...client,
			...scope("discord"),
			issuer: mock("discord"),
			authorization: mock("discord/api/oauth2/authorize"),
			token: mock("discord/api/oauth2/token"),
			userinfo: mock("discord/api/users/@me"),
		}),
		factory(FacebookProvider)({
			...client,
			...scope("facebook"),
			authorization: mock("facebook/dialog/oauth"),
			token: mock("facebook/graph/oauth/access_token"),
			userinfo: mock("facebook/graph/me"),
		}),
		factory(LinkedInProvider)({ ...client, ...linkedin(mock("linkedin")) }),
		factory(AzureADProvider)({
			...client,
			...azure,
			tenantId: "example.onmicrosoft.com",
			wellKnown: mock(
				"login.microsoftonline.com/example.onmicrosoft.com/v2.0/.well-known/openid-configuration",
			),
		}),
		factory(TwitterProvider)({
			...client,
			...scope("twitter"),
			// NextAuth v4 defaults to X's OAuth 1.0a API; the mock serves OAuth 2.0.
			version: "2.0",
			authorization: mock("x/i/oauth2/authorize"),
			token: mock("x/2/oauth2/token"),
			userinfo: mock("x/2/users/me"),
		}),
	];
}

// Your app would switch on NODE_ENV, so production uses the real providers:
//   const useMock = process.env.NODE_ENV !== "production";
// This demo also runs the mock in production on Vercel, where NODE_ENV is
// always "production", so its committed .env sets MOCKATOO_FORCE=true.
// Delete that line from .env before you ship.
export function authOptions(useMock: boolean, origin: string): AuthOptions {
	return {
		secret: process.env.AUTH_SECRET,
		pages: { signIn: "/", error: "/" },
		// Apple posts its callback from another site (response_mode=form_post),
		// and browsers drop NextAuth's default SameSite=Lax PKCE cookie on it.
		cookies: {
			pkceCodeVerifier: {
				name: "next-auth.pkce.code_verifier",
				options: {
					httpOnly: true,
					sameSite: "none",
					path: "/",
					secure: true,
					maxAge: 900,
				},
			},
		},
		providers: useMock ? mockProviders(origin) : realProviders(),
	};
}
