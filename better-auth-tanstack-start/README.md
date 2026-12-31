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
  English · <a href="https://github.com/mockatoo/examples/blob/main/better-auth-tanstack-start/README.pt-BR.md">Português (Brasil)</a> · <a href="https://github.com/mockatoo/examples/blob/main/better-auth-tanstack-start/README.es.md">Español</a> · <a href="https://github.com/mockatoo/examples/blob/main/better-auth-tanstack-start/README.fr.md">Français</a> · <a href="https://github.com/mockatoo/examples/blob/main/better-auth-tanstack-start/README.ja.md">日本語</a> · <a href="https://github.com/mockatoo/examples/blob/main/better-auth-tanstack-start/README.zh-Hans.md">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/mockatoo/examples/actions/workflows/better-auth-tanstack-start.yml"><img src="https://github.com/mockatoo/examples/actions/workflows/better-auth-tanstack-start.yml/badge.svg" alt="Better Auth + TanStack Start"></a>
</p>

<p align="center">
  <a href="https://mockatoo.globalunderdog.com">Website</a> ·
  <a href="https://mockatoo.globalunderdog.com/docs">Documentation</a> ·
  <a href="https://github.com/mockatoo/connectors">Connectors</a> ·
  <a href="https://app.mockatoo.globalunderdog.com">Create a free test account</a>
</p>

# Better Auth + TanStack Start

A small TanStack Start (React) sign-in app using Better Auth’s cookie session and Mockatoo’s simulated Apple, Google, GitHub, Discord, Facebook, LinkedIn, Microsoft, and X providers. Auth setup lives in `src/lib/auth.ts`, and Better Auth’s handler is mounted at `src/routes/api/auth/$.ts`. The home route’s loader reads the session on the server through a server function (`src/lib/auth.functions.ts`). OAuth state and the session are stored in cookies. With no database configured, Better Auth keeps users and accounts in memory, so a restart forgets them; sign-in doesn't depend on them.

## Run locally

Use Node.js 24 and pnpm 10. Create a test account at [Mockatoo](https://app.mockatoo.globalunderdog.com), then create `.env.local`:

```sh
BETTER_AUTH_SECRET=<output of openssl rand -base64 32>
MOCKATOO_TEST_EMAIL=<your Mockatoo test email>
MOCKATOO_TEST_PASSWORD=<your Mockatoo test password>
```

`MOCKATOO_TEST_EMAIL` and `MOCKATOO_TEST_PASSWORD` are only for browser tests. The committed `.env` turns the mock on in production builds too; `pnpm dev` uses it either way.

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. Run the browser tests with `pnpm test` after installing Chromium using `pnpm exec playwright install chromium`. They run against a production build (`pnpm build && pnpm start`).

## Deploy

Deploy this directory to Vercel with the TanStack Start framework preset. The build uses Nitro’s Vite plugin (`nitro/vite` in `vite.config.ts`), which detects Vercel and emits its output. Set `BETTER_AUTH_SECRET` in the Production and Preview environments using `openssl rand -base64 32`; the server reads it from `process.env` at runtime. The app derives its callback origin from the incoming request, so previews and the production alias work without a URL setting.

## MOCKATOO_FORCE is read at build time

Vite loads `.env` only while building, and the built server (`node .output/server/index.mjs`, or a Vercel function) doesn't read it. So `vite.config.ts` reads `MOCKATOO_FORCE` with `loadEnv` and bakes it into the server bundle as `__MOCKATOO_FORCE__`, and `src/lib/auth.ts` switches on that and `import.meta.env.DEV`. Rebuild after changing it.

## Before production

Mockatoo is for development and testing, not production authentication. Delete `MOCKATOO_FORCE` from `.env`. Production then uses the real providers and `pnpm dev` keeps the mock. The bundled Playwright test runs a production build, so run it with `MOCKATOO_FORCE=true pnpm test` after that. Register each OAuth application with its provider and use the callback URL `https://<your-domain>/api/auth/callback/<provider-id>`. Set the corresponding `*_CLIENT_ID` and `*_CLIENT_SECRET` deployment variables: `APPLE`, `GOOGLE`, `GITHUB`, `DISCORD`, `FACEBOOK`, `LINKEDIN`, `MICROSOFT`, and `TWITTER`. Apple requires its provider-specific signed client secret. Microsoft is configured for the `common` tenant. Configure only providers for which you have credentials, and remove unused providers and buttons.
