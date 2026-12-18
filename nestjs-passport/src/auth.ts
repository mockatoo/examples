import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { Request } from "express";
import type { Profile as PassportProfile } from "passport";
import passport from "passport";
import OAuth2Strategy from "passport-oauth2";
import OpenIDConnectStrategy from "passport-openidconnect";

type ProviderKind = "oidc" | "oauth2";

type ProviderDefinition = {
	id: string;
	name: string;
	kind: ProviderKind;
	issuer?: string;
	mockPath?: string;
	authorizationURL?: string;
	tokenURL?: string;
	userInfoURL?: string;
	emailURL?: string;
	scope: string;
	clientEnv: string;
};

type Provider = ProviderDefinition & { clientID: string; clientSecret: string };

type OidcMetadata = {
	issuer?: string;
	authorization_endpoint?: string;
	token_endpoint?: string;
	userinfo_endpoint?: string;
};

// These are the providers offered by the comparable Mockatoo examples. OIDC
// providers use discovery; the other three use Passport's generic OAuth2 strategy.
const definitions: ProviderDefinition[] = [
	{
		id: "google",
		name: "Google",
		kind: "oidc",
		issuer: "https://accounts.google.com",
		mockPath: "/google",
		scope: "profile email",
		clientEnv: "GOOGLE",
	},
	{
		id: "github",
		name: "GitHub",
		kind: "oauth2",
		mockPath: "/github",
		authorizationURL: "https://github.com/login/oauth/authorize",
		tokenURL: "https://github.com/login/oauth/access_token",
		userInfoURL: "https://api.github.com/user",
		emailURL: "https://api.github.com/user/emails",
		scope: "read:user user:email",
		clientEnv: "GITHUB",
	},
	{
		id: "apple",
		name: "Apple",
		kind: "oidc",
		issuer: "https://appleid.apple.com",
		mockPath: "/apple",
		scope: "email name",
		clientEnv: "APPLE",
	},
	{
		id: "discord",
		name: "Discord",
		kind: "oidc",
		issuer: "https://discord.com",
		mockPath: "/discord",
		scope: "identify email",
		clientEnv: "DISCORD",
	},
	{
		id: "facebook",
		name: "Facebook",
		kind: "oauth2",
		mockPath: "/facebook",
		authorizationURL: "https://www.facebook.com/v20.0/dialog/oauth",
		tokenURL: "https://graph.facebook.com/v20.0/oauth/access_token",
		userInfoURL: "https://graph.facebook.com/v20.0/me?fields=id,name,email",
		scope: "email,public_profile",
		clientEnv: "FACEBOOK",
	},
	{
		id: "linkedin",
		name: "LinkedIn",
		kind: "oidc",
		issuer: "https://www.linkedin.com/oauth",
		mockPath: "/linkedin/oauth",
		scope: "profile email",
		clientEnv: "LINKEDIN",
	},
	{
		id: "microsoft",
		name: "Microsoft",
		kind: "oidc",
		issuer: "https://login.microsoftonline.com/common/v2.0",
		mockPath:
			"/login.microsoftonline.com/00000000-0000-4000-8000-000000000001/v2.0",
		scope: "profile email",
		clientEnv: "MICROSOFT",
	},
	{
		id: "x",
		name: "X",
		kind: "oauth2",
		mockPath: "/x",
		authorizationURL: "https://twitter.com/i/oauth2/authorize",
		tokenURL: "https://api.x.com/2/oauth2/token",
		userInfoURL: "https://api.x.com/2/users/me?user.fields=confirmed_email",
		scope: "tweet.read users.read users.email",
		clientEnv: "TWITTER",
	},
];

let configured: Provider[] = [];

const required = (value: string | undefined, name: string) => {
	if (!value) throw new Error(`Missing ${name}.`);
	return value;
};

async function discovery(issuer: string): Promise<
	OidcMetadata & {
		issuer: string;
		authorization_endpoint: string;
		token_endpoint: string;
	}
> {
	const response = await fetch(`${issuer}/.well-known/openid-configuration`);
	if (!response.ok) throw new Error(`OIDC discovery failed for ${issuer}.`);
	const metadata = (await response.json()) as OidcMetadata;
	if (
		!metadata.issuer ||
		!metadata.authorization_endpoint ||
		!metadata.token_endpoint
	)
		throw new Error(`OIDC discovery is incomplete for ${issuer}.`);
	return metadata as OidcMetadata & {
		issuer: string;
		authorization_endpoint: string;
		token_endpoint: string;
	};
}

async function profile(url: string, accessToken: string): Promise<unknown> {
	const response = await fetch(url, {
		headers: {
			Authorization: `Bearer ${accessToken}`,
			Accept: "application/json",
			"User-Agent": "mockatoo-nestjs-passport-example",
		},
	});
	if (!response.ok) throw new Error("Provider profile request failed.");
	return response.json();
}

function emailFromProfile(value: unknown) {
	if (!value || typeof value !== "object") return undefined;
	const record = value as Record<string, unknown>;
	const email = record.email;
	if (typeof email === "string") return email;
	if (record.data && typeof record.data === "object") {
		const nested = record.data as Record<string, unknown>;
		const confirmedEmail = nested.confirmed_email;
		if (typeof confirmedEmail === "string") return confirmedEmail;
	}
	return undefined;
}

class StatelessStateStore {
	constructor(private readonly secret: string) {}

	store(
		_req: Request,
		context: { nonce?: string; maxAge?: number; issued?: string },
		_appState: object | undefined,
		_meta: object | undefined,
		done: (error: Error | null, state?: string) => void,
	) {
		const payload = Buffer.from(
			JSON.stringify({
				nonce: context.nonce,
				maxAge: context.maxAge,
				issued: context.issued,
				token: randomBytes(24).toString("base64url"),
			}),
		).toString("base64url");
		const signature = createHmac("sha256", this.secret)
			.update(payload)
			.digest("base64url");
		done(null, `${payload}.${signature}`);
	}

	verify(
		_req: Request,
		state: string,
		done: (
			error: Error | null,
			context?: { nonce?: string; maxAge?: number; issued?: string } | false,
			appState?: object,
		) => void,
	) {
		try {
			const [payload, signature] = state.split(".");
			const expected = createHmac("sha256", this.secret)
				.update(payload)
				.digest("base64url");
			if (
				!signature ||
				!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
			)
				return done(null, false);
			const value = JSON.parse(
				Buffer.from(payload, "base64url").toString("utf8"),
			) as { nonce?: string; maxAge?: number; issued?: string };
			return done(null, {
				nonce: value.nonce,
				maxAge: value.maxAge,
				issued: value.issued,
			});
		} catch {
			return done(null, false);
		}
	}
}

async function registerOidc(
	provider: Provider,
	issuer: string,
	stateSecret: string,
) {
	const metadata = await discovery(issuer);
	passport.use(
		provider.id,
		new OpenIDConnectStrategy(
			{
				issuer: metadata.issuer,
				authorizationURL: metadata.authorization_endpoint,
				tokenURL: metadata.token_endpoint,
				userInfoURL: metadata.userinfo_endpoint || "",
				clientID: provider.clientID,
				clientSecret: provider.clientSecret,
				callbackURL: `/auth/${provider.id}/callback`,
				scope: provider.scope,
				nonce: provider.id === "linkedin" ? undefined : "enabled",
				responseMode: provider.id === "apple" ? "form_post" : undefined,
				sessionKey: `openidconnect:${provider.id}`,
				// SameSite=Lax cookies are not sent on Apple's cross-site form_post.
				store:
					provider.id === "apple"
						? new StatelessStateStore(stateSecret)
						: undefined,
				skipUserProfile: provider.id === "apple",
			},
			(
				_issuer: string,
				value: PassportProfile,
				done: OpenIDConnectStrategy.VerifyCallback,
			) => {
				const email = value.emails?.[0]?.value;
				if (typeof email !== "string") return done(new Error("Missing email."));
				done(null, { email, provider: provider.id });
			},
		),
	);
}

async function registerOAuth2(provider: Provider, config: ProviderDefinition) {
	passport.use(
		provider.id,
		new OAuth2Strategy(
			{
				authorizationURL: required(
					config.authorizationURL,
					"authorization URL",
				),
				tokenURL: required(config.tokenURL, "token URL"),
				clientID: provider.clientID,
				clientSecret: provider.clientSecret,
				callbackURL: `/auth/${provider.id}/callback`,
				scope: config.scope,
				state: true,
				pkce: provider.id === "x",
				customHeaders:
					provider.id === "x"
						? {
								Authorization: `Basic ${Buffer.from(`${provider.clientID}:${provider.clientSecret}`).toString("base64")}`,
							}
						: undefined,
				sessionKey: `oauth2:${provider.id}`,
				skipUserProfile: true,
			},
			async (
				accessToken: string,
				_refreshToken: string,
				_profile: unknown,
				done: OAuth2Strategy.VerifyCallback,
			) => {
				try {
					const value = await profile(
						required(config.userInfoURL, "user info URL"),
						accessToken,
					);
					let email = emailFromProfile(value);
					if (!email && provider.id === "github") {
						const emails = await profile(
							required(config.emailURL, "email URL"),
							accessToken,
						);
						if (Array.isArray(emails)) {
							const primary = emails.find(
								(item) =>
									item &&
									typeof item === "object" &&
									(item as Record<string, unknown>).primary === true,
							);
							email = emailFromProfile(primary ?? emails[0]);
						}
					}
					if (!email) throw new Error("Missing email.");
					done(null, { email, provider: provider.id });
				} catch (error) {
					done(error as Error);
				}
			},
		),
	);
}

export async function configurePassport() {
	// Your app would switch on NODE_ENV, so production uses the real providers:
	//   const useMock = process.env.NODE_ENV !== "production";
	// This demo runs locally and in CI with NODE_ENV unset, so the mock stays
	// active; a deployment that sets NODE_ENV=production uses the real providers.
	const stateSecret = required(process.env.SESSION_SECRET, "SESSION_SECRET");
	const useMock =
		process.env.NODE_ENV !== "production" ||
		process.env.MOCKATOO_FORCE === "true";
	// Optional origin override for Mockatoo's own tests; unset uses the hosted service.
	const origin =
		process.env.MOCKATOO_URL || "https://app.mockatoo.globalunderdog.com";
	const next: Provider[] = [];
	for (const definition of definitions) {
		const prefix = definition.clientEnv;
		const clientID = useMock ? "mockatoo" : process.env[`${prefix}_CLIENT_ID`];
		const clientSecret = useMock
			? "mockatoo-secret"
			: process.env[`${prefix}_CLIENT_SECRET`];
		if (!clientID || !clientSecret) continue;
		const provider = { ...definition, clientID, clientSecret };
		if (definition.kind === "oidc") {
			const issuer = useMock
				? new URL(
						required(definition.mockPath, "Mockatoo provider path"),
						origin,
					).href
				: process.env[`${prefix}_ISSUER`] ||
					required(definition.issuer, `${prefix}_ISSUER`);
			await registerOidc(provider, issuer, stateSecret);
		} else {
			const mock = useMock;
			const config = mock
				? {
						...definition,
						authorizationURL: new URL(
							definition.id === "github"
								? "/github/login/oauth/authorize"
								: definition.id === "x"
									? "/x/i/oauth2/authorize"
									: "/facebook/dialog/oauth",
							origin,
						).href,
						tokenURL: new URL(
							definition.id === "github"
								? "/github/login/oauth/access_token"
								: definition.id === "x"
									? "/x/2/oauth2/token"
									: "/facebook/graph/oauth/access_token",
							origin,
						).href,
						userInfoURL: new URL(
							definition.id === "github"
								? "/github/api/v3/user"
								: definition.id === "x"
									? "/x/2/users/me?user.fields=confirmed_email"
									: "/facebook/graph/me?fields=id,name,email",
							origin,
						).href,
						emailURL:
							definition.id === "github"
								? new URL("/github/api/v3/user/emails", origin).href
								: undefined,
					}
				: definition;
			await registerOAuth2(provider, config);
		}
		next.push(provider);
	}
	if (!next.length)
		throw new Error("Configure a provider or set MOCKATOO_FORCE=true.");
	configured = next;
	return configured;
}

export function providers() {
	return configured;
}

export { passport };
