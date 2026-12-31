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
  English · <a href="https://github.com/mockatoo/examples/blob/main/nestjs-passport/README.pt-BR.md">Português (Brasil)</a> · <a href="https://github.com/mockatoo/examples/blob/main/nestjs-passport/README.es.md">Español</a> · <a href="https://github.com/mockatoo/examples/blob/main/nestjs-passport/README.fr.md">Français</a> · <a href="https://github.com/mockatoo/examples/blob/main/nestjs-passport/README.ja.md">日本語</a> · <a href="https://github.com/mockatoo/examples/blob/main/nestjs-passport/README.zh-Hans.md">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/mockatoo/examples/actions/workflows/nestjs-passport.yml"><img src="https://github.com/mockatoo/examples/actions/workflows/nestjs-passport.yml/badge.svg" alt="NestJS + Passport"></a>
</p>

<p align="center">
  <a href="https://mockatoo.globalunderdog.com">Website</a> ·
  <a href="https://mockatoo.globalunderdog.com/docs">Documentation</a> ·
  <a href="https://github.com/mockatoo/connectors">Connectors</a> ·
  <a href="https://app.mockatoo.globalunderdog.com">Create a free test account</a>
</p>

# NestJS + Passport

A small NestJS app using Passport's generic `passport-openidconnect` and
`passport-oauth2` strategies. It signs in with Google, GitHub, Apple, Discord,
Facebook, LinkedIn, Microsoft, or X through Mockatoo, then shows the signed-in
email and signs out. `src/auth.ts` is the complete provider setup: OIDC
providers use their discovery documents, while OAuth-only providers use their
standard authorization, token, and profile endpoints.

The app runs the mock whenever `NODE_ENV` isn't `production`, which covers
`pnpm dev` and the compiled server in CI. In a production deployment it reads
each provider's real credentials from its variables. The app sets
`PassportModule.register({ session: false })`; its sessions are signed,
cookie-based `cookie-session` sessions, so it needs no database. It is
intended for local development and CI rather than a Vercel deployment: the
NestJS Express server is a conventional long-running Node process, not a
Vercel-native function. For a deployed app, keep the same Passport setup but
export a serverless handler and use a production session strategy. The
[NestJS guide](https://mockatoo.globalunderdog.com/docs/nestjs) walks through
the setup.

## Run locally

Use Node.js 24 and pnpm 10. Create `.env.local` with a random session secret
(at least 32 characters), then add the test account credentials if you want to
run the browser tests. The app never uses those test credentials.

```sh
printf 'SESSION_SECRET=%s\n' "$(openssl rand -base64 32)" > .env.local
# Add MOCKATOO_TEST_EMAIL and MOCKATOO_TEST_PASSWORD to .env.local for tests.
pnpm install
pnpm dev
```

Open http://localhost:3000. Run `pnpm exec playwright install chromium`, then
run `pnpm test` to check every provider, sign-out, and denied consent. Set
`PORT` to use another port; the app and Playwright configuration honor it.

## Mockatoo endpoints

For Google, Apple, Discord, LinkedIn, and Microsoft, the app reads
`/.well-known/openid-configuration` below these Mockatoo issuers:

| Provider | Mock issuer |
| --- | --- |
| Google | `https://app.mockatoo.globalunderdog.com/google` |
| Apple | `https://app.mockatoo.globalunderdog.com/apple` |
| Discord | `https://app.mockatoo.globalunderdog.com/discord` |
| LinkedIn | `https://app.mockatoo.globalunderdog.com/linkedin/oauth` |
| Microsoft | `https://app.mockatoo.globalunderdog.com/login.microsoftonline.com/00000000-0000-4000-8000-000000000001/v2.0` |

GitHub uses `/github/login/oauth/authorize`, `/github/login/oauth/access_token`,
and `/github/api/v3/user`; Facebook uses `/facebook/dialog/oauth`,
`/facebook/graph/oauth/access_token`, and `/facebook/graph/me`; X uses
`/x/i/oauth2/authorize`, `/x/2/oauth2/token`, and `/x/2/users/me`.

## Before using real providers

Deploy with `NODE_ENV=production`. During development and in CI the mock
remains active; a production run then reads each provider's real credentials
from its variables. Never commit those values. Callback URLs are
`https://<your-domain>/auth/<provider>/callback`.

| Provider | Variables |
| --- | --- |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_ISSUER` |
| GitHub | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` |
| Apple | `APPLE_CLIENT_ID`, `APPLE_CLIENT_SECRET`, `APPLE_ISSUER` |
| Discord | `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_ISSUER` |
| Facebook | `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET` |
| LinkedIn | `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`, `LINKEDIN_ISSUER` |
| Microsoft | `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, `MICROSOFT_ISSUER` |
| X | `TWITTER_CLIENT_ID`, `TWITTER_CLIENT_SECRET` |

Register web OAuth clients with each provider and set the matching issuer for
OIDC providers. Mockatoo is for development and testing, not production identity.
