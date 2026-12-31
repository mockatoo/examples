<p align="center">
  <img src="../mockatoo-logo.png" alt="Mockatoo" width="128" height="128">
</p>

<h1 align="center">Mockatoo</h1>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../readme-headline-dark.svg">
    <img src="../readme-headline-light.svg" alt="Test Google, Microsoft, GitHub, Apple, Discord, LinkedIn, X and Facebook sign-in in CI, without getting blocked. One free OAuth provider for agentic development, E2E tests, and CI. No app registration, no bot checks, no fragile workarounds." width="880">
  </picture>
</p>

<p align="center">
  English · <a href="https://github.com/mockatoo/examples/blob/main/sidebase-nuxt-auth/README.pt-BR.md">Português (Brasil)</a> · <a href="https://github.com/mockatoo/examples/blob/main/sidebase-nuxt-auth/README.es.md">Español</a> · <a href="https://github.com/mockatoo/examples/blob/main/sidebase-nuxt-auth/README.fr.md">Français</a> · <a href="https://github.com/mockatoo/examples/blob/main/sidebase-nuxt-auth/README.ja.md">日本語</a> · <a href="https://github.com/mockatoo/examples/blob/main/sidebase-nuxt-auth/README.zh-Hans.md">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/mockatoo/examples/actions/workflows/sidebase-nuxt-auth.yml"><img src="https://github.com/mockatoo/examples/actions/workflows/sidebase-nuxt-auth.yml/badge.svg" alt="NuxtAuth + Nuxt"></a>
</p>

<p align="center">
  <a href="https://mockatoo.globalunderdog.com">Website</a> ·
  <a href="https://mockatoo.globalunderdog.com/docs">Documentation</a> ·
  <a href="https://github.com/mockatoo/connectors">Connectors</a> ·
  <a href="https://app.mockatoo.globalunderdog.com">Create a free test account</a>
</p>

# NuxtAuth + Nuxt 4

A sign-in example using [NuxtAuth](https://github.com/sidebase/nuxt-auth) (`@sidebase/nuxt-auth`) and Mockatoo's simulated Apple, Google, GitHub, Discord, Facebook, LinkedIn, Microsoft, and X providers. NuxtAuth's `authjs` provider runs NextAuth v4 (`next-auth` 4.24.15) under the hood. Sessions are NextAuth's default JWT cookies; there is no database or adapter. Auth configuration lives in `lib/auth.ts`.

The example runs `next-auth` 4.24.15, the lowest 4.x release that fixes [GHSA-7rqj-j65f-68wh](https://github.com/advisories/GHSA-7rqj-j65f-68wh) and [GHSA-xmf8-cvqr-rfgj](https://github.com/advisories/GHSA-xmf8-cvqr-rfgj). `@sidebase/nuxt-auth` 1.4.0 declares `next-auth` `~4.21.1` and imports `AuthHandler` from `next-auth/core`, an export that `next-auth` removed in 4.23.0. A committed pnpm patch, `patches/next-auth@4.24.15.patch`, restores that `./core` entry in `next-auth`'s `package.json` `exports`, so pnpm applies it on install and the Nuxt server build resolves; the repository's root `package.json` registers the same patch so the example builds inside the monorepo too. 4.24.15 also no longer reads the origin `@sidebase/nuxt-auth` passes it, so `server/plugins/secret.ts` sets `AUTH_TRUST_HOST=true` and supplies `x-forwarded-proto` from the connection, which keeps the callback URL right on any port. Because 4.24.15 is outside the declared `~4.21.1` range, `pnpm install` prints an unmet-peer warning for `next-auth`; it is expected. The patch stays until [nuxt-auth supports `next-auth` 4.24.15](https://github.com/sidebase/nuxt-auth/issues/514).

The Mockatoo connector for Auth.js targets Auth.js v5 (`@auth/core`), so this example uses no connector. `lib/auth.ts` passes NextAuth v4's own providers the mock's endpoints and its shared `mockatoo` client. NextAuth merges them into each provider's defaults, so the provider ids, scopes, and profile mappings stay the same. For an Auth.js v5 app on Nuxt, see the [Auth.js + Nuxt example](https://github.com/mockatoo/examples/tree/main/authjs-nuxt).

## Run locally

Use Node.js 24 and pnpm 10. Create a test account at [Mockatoo](https://app.mockatoo.globalunderdog.com), then create `.env.local` with `AUTH_SECRET`, `MOCKATOO_TEST_EMAIL`, and `MOCKATOO_TEST_PASSWORD`. Generate the auth secret with `openssl rand -base64 32`. The email and password are only used by the Playwright tests.

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. Run `pnpm test` to exercise sign-in, sign-out, denied consent, and a GitHub user with a private email (install Chromium first with `pnpm exec playwright install chromium`).

`nuxt.config.ts` reads the Mockatoo switch at build time; the committed `.env` turns the mock on in production builds too, and `pnpm dev` uses it either way. NuxtAuth's `trustHost: true` takes the origin from each request, so localhost, previews and the production alias need no `AUTH_ORIGIN`. `AUTH_SECRET` is read only at runtime. The dev command loads local secrets from `.env.local` before Nuxt loads the non-secret `.env` config.

## What NextAuth v4 needs

Most providers only need their URLs moved. A few need more, at the real provider as well as at the mock:

- **Provider imports.** NextAuth v4 is CommonJS, so in Nuxt's server build each `next-auth/providers/*` default import is the module object. `lib/auth.ts` unwraps `.default`, as NuxtAuth's docs do.
- **GitHub.** The provider's `/user/emails` fallback for a private email is hard-coded to `api.github.com`, so the mock's version supplies the same lookup against the mock's API.
- **Discord.** Discord sends `iss` with every sign-in, and NextAuth rejects it unless the provider sets `issuer`.
- **Apple.** Apple posts its callback from its own site (`response_mode=form_post`), and browsers drop NextAuth's default `SameSite=Lax` PKCE cookie on that request. The app sets that cookie to `SameSite=None; Secure`.
- **Microsoft.** NextAuth's `azure-ad` provider can't check the `common` tenant's `{tenantid}` issuer, so it uses a single tenant. Its profile also skips the Graph photo request.
- **LinkedIn.** NextAuth v4's provider requests the retired `r_liteprofile` and `r_emailaddress` scopes, so the app configures LinkedIn's OpenID Connect discovery and maps the ID token's claims.
- **X.** NextAuth v4 defaults to X's OAuth 1.0a API; `version: "2.0"` selects OAuth 2.0.
- **Callback URLs.** NuxtAuth's `signIn()` crashes on a relative `callbackUrl` in an app without a `pages/` directory, so this single-page app omits it and NuxtAuth returns to the current page.

## Deploy

Deploy this directory to Vercel and set a generated `AUTH_SECRET` in both Production and Preview environments. The committed `.env` keeps the demo on the mock; no deployment URL or provider credentials are needed.

## Before production

Delete `MOCKATOO_FORCE` from `.env`. Production then uses the real providers and `pnpm dev` keeps the mock. The bundled Playwright test runs a production build, so run it with `MOCKATOO_FORCE=true pnpm test` after that. Register an OAuth application with each provider and configure its callback as `https://<your-domain>/api/auth/callback/<provider-id>`. Set `<PROVIDER>_CLIENT_ID` and `<PROVIDER>_CLIENT_SECRET` in the deployment environment (for example, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`; Microsoft uses `AZURE_AD_CLIENT_ID`, `AZURE_AD_CLIENT_SECRET` and `AZURE_AD_TENANT_ID`, and X uses `TWITTER_CLIENT_ID` and `TWITTER_CLIENT_SECRET`). Apple requires its own signed client secret. Configure only providers for which you have credentials, and remove unused providers and buttons.

The app requests basic profile and email access where available. X's OAuth 2.0 user API does not provide an email address, so that option requests `users.read` and the `tweet.read` permission required for its user lookup, and identifies the user by name. Mockatoo is for development and testing, not production authentication.
