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
  English · <a href="https://github.com/mockatoo/examples/blob/main/omniauth-rails/README.pt-BR.md">Português (Brasil)</a> · <a href="https://github.com/mockatoo/examples/blob/main/omniauth-rails/README.es.md">Español</a> · <a href="https://github.com/mockatoo/examples/blob/main/omniauth-rails/README.fr.md">Français</a> · <a href="https://github.com/mockatoo/examples/blob/main/omniauth-rails/README.ja.md">日本語</a> · <a href="https://github.com/mockatoo/examples/blob/main/omniauth-rails/README.zh-Hans.md">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/mockatoo/examples/actions/workflows/omniauth-rails.yml"><img src="https://github.com/mockatoo/examples/actions/workflows/omniauth-rails.yml/badge.svg" alt="OmniAuth + Rails"></a>
</p>

<p align="center">
  <a href="https://mockatoo.globalunderdog.com">Website</a> ·
  <a href="https://mockatoo.globalunderdog.com/docs">Documentation</a> ·
  <a href="https://github.com/mockatoo/connectors">Connectors</a> ·
  <a href="https://app.mockatoo.globalunderdog.com">Create a free test account</a>
</p>

# OmniAuth + Rails

A Rails app using OmniAuth's Google, GitHub, and Facebook strategies with
`omniauth-rails_csrf_protection`. In development and CI, the strategies point
their authorization and token endpoints at Mockatoo. The app uses Rails' signed
cookie session store and needs no database.

This example is local and CI only. Rails' long-running Puma server is not
Vercel-native. Use a standard Rails host for deployment and move the session
secret to that host's secret manager. The
[Rails guide](https://mockatoo.globalunderdog.com/docs/rails) walks through the
setup.

## Run locally

Install Ruby 3.2, Bundler, Node.js 24, and pnpm 10. Create `.env.local` with a
generated `SESSION_SECRET` (at least 32 characters) and your Mockatoo test
credentials:

```sh
printf 'SESSION_SECRET=%s\n' "$(openssl rand -base64 32)" > .env.local
# Add MOCKATOO_TEST_EMAIL and MOCKATOO_TEST_PASSWORD to .env.local.
pnpm install
pnpm exec playwright install chromium
pnpm dev
```

Open http://localhost:3000. Run `pnpm test` to cover authorization, consent
denial, email display, and sign-out. Set `PORT` to use another port.

## Use real providers

Remove `MOCKATOO_FORCE=true` from `.env`, set `RAILS_ENV=production` (or
`NODE_ENV=production`), and supply credentials for all three providers (the app
raises at startup if one is missing). Register each callback as
`https://<your-domain>/auth/<provider>/callback`.

| Provider | Environment variables | Callback path |
| --- | --- | --- |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `/auth/google_oauth2/callback` |
| GitHub | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | `/auth/github/callback` |
| Facebook | `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET` | `/auth/facebook/callback` |

The Mockatoo provider URLs can be replaced for local testing with
`MOCKATOO_URL`. Mockatoo is for development and testing, not production
identity.
