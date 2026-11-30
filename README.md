# Highlit SDK playground

A React host for trying `@admin-highlit/web-sdk` against a sample storefront: store home, product page, and social feed. Paste an app token and placement tokens, then watch the events the SDK emits.

Tokens stay in this browser (`localStorage`). Nothing is written into the repo.

## Local SDK source

From this folder, with `highlit_sdk` checked out next to it and its dependencies installed:

```sh
pnpm install
pnpm dev
```

Opens `http://localhost:5182` and compiles `../highlit_sdk/packages/sdk/src`. The badge says **Local SDK**. Edits in the SDK refresh with the dev server.

If `highlit_sdk/.env.staging.local` exists, the first visit prefills `HIGHLIT_STAGING_API`, `HIGHLIT_STAGING_APP_TOKEN`, and `HIGHLIT_STAGING_PLACEMENT_TOKEN`. A saved playground replaces that prefill.

Allow `http://localhost:5182` on the Highlit project, or the API refuses the origin.

## Published package

```sh
pnpm dev:remote
```

Uses the `@admin-highlit/web-sdk` version installed in this app. Refresh it with:

```sh
pnpm add @admin-highlit/web-sdk@latest
```

`pnpm build` always bundles that installed package, not the local source.

## Hosted playground

https://highlitt.github.io/sdk-playground/

Each push to `main` installs the newest `@admin-highlit/web-sdk` and publishes that build. Allow `https://highlitt.github.io` on the Highlit project, or the API refuses the origin.

Local `pnpm dev` still compiles the SDK source beside this folder. The hosted site always uses the published package.
