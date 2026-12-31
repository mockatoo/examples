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
  English · <a href="https://github.com/mockatoo/examples/blob/main/ueberauth-phoenix/README.pt-BR.md">Português (Brasil)</a> · <a href="https://github.com/mockatoo/examples/blob/main/ueberauth-phoenix/README.es.md">Español</a> · <a href="https://github.com/mockatoo/examples/blob/main/ueberauth-phoenix/README.fr.md">Français</a> · <a href="https://github.com/mockatoo/examples/blob/main/ueberauth-phoenix/README.ja.md">日本語</a> · <a href="https://github.com/mockatoo/examples/blob/main/ueberauth-phoenix/README.zh-Hans.md">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/mockatoo/examples/actions/workflows/ueberauth-phoenix.yml"><img src="https://github.com/mockatoo/examples/actions/workflows/ueberauth-phoenix.yml/badge.svg" alt="Ueberauth + Phoenix"></a>
</p>

<p align="center">
  <a href="https://mockatoo.globalunderdog.com">Website</a> ·
  <a href="https://mockatoo.globalunderdog.com/docs">Documentation</a> ·
  <a href="https://github.com/mockatoo/connectors">Connectors</a> ·
  <a href="https://app.mockatoo.globalunderdog.com">Create a free test account</a>
</p>

# Ueberauth + Phoenix

A Phoenix app using Ueberauth's Google, GitHub, Apple, and Facebook strategies.
In development and CI, the strategies point their authorization and token
endpoints at Mockatoo. Small strategy wrappers keep Ueberauth's provider
implementations while adapting Mockatoo's Apple client authentication and
Google ID-token profile. The app uses Phoenix's signed cookie session and needs
no database.

This example is local and CI only. Phoenix's conventional long-running server is
not Vercel-native. Use a normal Phoenix host for deployment and move the session
secret to that host's secret manager. The
[Phoenix guide](https://mockatoo.globalunderdog.com/docs/phoenix) walks through
the setup.

## Run locally

Install Elixir 1.14 with OTP 24, Node.js 24, and pnpm 10. Create `.env.local`
with a generated `SESSION_SECRET` (at least 64 characters) and your Mockatoo
test credentials:

```sh
printf 'SESSION_SECRET=%s\n' "$(openssl rand -base64 48)" > .env.local
# Add MOCKATOO_TEST_EMAIL and MOCKATOO_TEST_PASSWORD to .env.local.
pnpm install
pnpm exec playwright install chromium
pnpm dev
```

Open http://localhost:3000. Run `pnpm test` to cover authorization, consent
denial, email display, and sign-out. Set `PORT` to use another port.

## Use real providers

Remove `MOCKATOO_FORCE=true` from `.env`, set `NODE_ENV=production`, and supply
credentials for all four providers (the app raises at startup if one is
missing). Register each callback as
`https://<your-domain>/auth/<provider>/callback`.

| Provider | Environment variables |
| --- | --- |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| GitHub | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` |
| Apple | `APPLE_CLIENT_ID`, `APPLE_CLIENT_SECRET` |
| Facebook | `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET` |

The Mockatoo provider URLs can be replaced for local testing with
`MOCKATOO_URL`. Mockatoo is for development and testing, not production
identity. Ueberauth's Discord, LinkedIn, Microsoft, and Twitter strategies are
not included: Discord and Microsoft hard-code profile endpoints, LinkedIn pins an
incompatible `oauth2` dependency, and Twitter uses OAuth 1.0 while Mockatoo's X
provider uses OAuth 2.0.
