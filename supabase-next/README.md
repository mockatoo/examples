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
  English · <a href="https://github.com/mockatoo/examples/blob/main/supabase-next/README.pt-BR.md">Português (Brasil)</a> · <a href="https://github.com/mockatoo/examples/blob/main/supabase-next/README.es.md">Español</a> · <a href="https://github.com/mockatoo/examples/blob/main/supabase-next/README.fr.md">Français</a> · <a href="https://github.com/mockatoo/examples/blob/main/supabase-next/README.ja.md">日本語</a> · <a href="https://github.com/mockatoo/examples/blob/main/supabase-next/README.zh-Hans.md">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/mockatoo/examples/actions/workflows/supabase-next.yml"><img src="https://github.com/mockatoo/examples/actions/workflows/supabase-next.yml/badge.svg" alt="Supabase Auth + Next.js"></a>
</p>

<p align="center">
  <a href="https://mockatoo.globalunderdog.com">Website</a> ·
  <a href="https://mockatoo.globalunderdog.com/docs">Documentation</a> ·
  <a href="https://github.com/mockatoo/connectors">Connectors</a> ·
  <a href="https://app.mockatoo.globalunderdog.com">Create a free test account</a>
</p>

# Supabase Auth + Next.js

Sign in with Google, Microsoft, and Apple through Supabase Auth's `signInWithOAuth`, run server-side in a Next.js server action with the PKCE flow. The `@supabase/ssr` cookie adapter stores the PKCE verifier and the session in cookies, and the callback route exchanges the code for a session. Mockatoo is registered as Supabase custom OIDC providers, so there is no connector package: auth setup lives in `lib/providers.ts`, and `mockatoo supabase init` (from the `@mockatoo/mockatoo` dev dependency) creates the three providers.

The [Supabase guide](https://mockatoo.globalunderdog.com/docs/supabase) walks through the setup.

## Providers

All three are Supabase custom OIDC providers created by `mockatoo supabase init`:

- Google points at the Mockatoo issuer `/google`.
- Microsoft points at a fixed single-tenant issuer, because Supabase checks the discovery document's issuer exactly and the multi-tenant `common` document names a `{tenantid}` placeholder. Microsoft sends no `email_verified` claim; sign-in works on the local stack, which needs no email confirmation.
- Apple sets `authorization_params` `response_mode=form_post`, which Apple requires when the email scope is requested.

## Not deployed

Supabase Auth keeps users in Postgres, so this example runs the local Supabase stack from the Supabase CLI and runs only locally and in CI, with no live demo. A deployment would need a hosted Supabase project, a hosted database, which these examples don't use.

## Run locally

Use Node.js 24, pnpm 10, and Docker.

```sh
pnpm install
pnpm supabase:start
```

`pnpm supabase:start` starts the stack, creates the three Mockatoo providers and prints the Supabase URL and publishable key. Copy them into `.env.local`:

```sh
NEXT_PUBLIC_SUPABASE_URL=<Supabase URL>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<Publishable key>
```

Then run `pnpm dev` and open http://localhost:3000. `supabase db reset` deletes the custom providers; rerun `pnpm supabase:providers` to recreate them. When you're done, `pnpm supabase:stop` stops the stack. `pnpm run ci` starts the stack for lint, typecheck and the tests, and stops it when they finish, pass or fail.

## Browser tests

Add `MOCKATOO_TEST_EMAIL` and `MOCKATOO_TEST_PASSWORD` from your [Mockatoo account](https://app.mockatoo.globalunderdog.com) to `.env.local`, then run:

```sh
pnpm exec playwright install chromium
pnpm supabase:start
pnpm test
```

The test reads the stack's URL and publishable key itself.

## Before production

Delete `MOCKATOO_FORCE` from `.env`. Production then uses Supabase's built-in `google`, `azure`, and `apple` providers: enable each in your hosted project's Auth settings with your own credentials and the callback `https://<project-ref>.supabase.co/auth/v1/callback`. Never create the Mockatoo custom providers on a production project: the shared client secret is public, so anyone with a Mockatoo account could sign in.
