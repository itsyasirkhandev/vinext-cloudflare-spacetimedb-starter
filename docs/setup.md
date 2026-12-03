# Setup Guide

This guide covers everything needed to configure and deploy this starter template locally and in production: environment variables, Firebase Auth, SpacetimeDB, Alchemy (Cloudflare Workers + R2), and GitHub Actions secrets and variables.

---

## 1. Prerequisites

- **Node.js**: `^24.11.1` or `>=26.0.0` (Node 24 recommended; matches GitHub Actions workflows).
- **pnpm**: `10.34.9` (`packageManager` in `package.json`).
- **SpacetimeDB CLI**: Installed locally (`v2.16.3` is used in CI). See the [SpacetimeDB TypeScript quickstart](https://spacetimedb.com/docs/quickstarts/typescript/).
- **Accounts**:
  - [Firebase](https://console.firebase.google.com/) project with **Authentication** enabled.
  - [SpacetimeDB Maincloud](https://spacetimedb.com/) account (for production database hosting).
  - [Cloudflare](https://dash.cloudflare.com/) account with **Workers** and **R2** enabled.
  - GitHub repository (if using the included CI/CD workflows).

---

## 2. Install Dependencies & Create `.env.local`

```sh
pnpm install
cp .env.example .env.local
```

---

## 3. Environment Variables

All `NEXT_PUBLIC_*` variables are **public build-time values** read in `lib/config.ts` and inlined by `vinext` into both the browser and Cloudflare Worker bundles.

> **Never put secrets in `NEXT_PUBLIC_*` variables.** Restart the dev server or rebuild after changing any of these values.

| Variable                           | Default (`.env.example` / `lib/config.ts`) | Required | Description                                                                                                                      |
| ---------------------------------- | ------------------------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`             | `http://localhost:5173`                    | Yes      | Canonical URL, Open Graph, Twitter metadata, JSON-LD, and sitemap origin. Set to your deployed `https://` origin in production.  |
| `NEXT_PUBLIC_SPACETIMEDB_URI`      | `ws://localhost:3000`                      | Yes      | SpacetimeDB WebSocket endpoint. Use `ws://localhost:3000` locally and your Maincloud `wss://` endpoint in production.            |
| `NEXT_PUBLIC_SPACETIMEDB_DB_NAME`  | `vinext-starter`                           | Yes      | Published SpacetimeDB database name or identity.                                                                                 |
| `NEXT_PUBLIC_FIREBASE_API_KEY`     | _(empty)_                                  | For Auth | Firebase Web app API key.                                                                                                        |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | _(empty)_                                  | For Auth | Firebase Auth domain (e.g., `your-project.firebaseapp.com`).                                                                     |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`  | _(empty)_                                  | For Auth | Firebase project ID. Used both client-side and as the JWT `aud` / `iss` suffix in `lib/auth/verify-token.ts` for `/api/uploads`. |
| `NEXT_PUBLIC_FIREBASE_APP_ID`      | _(empty)_                                  | Optional | Firebase Web App ID.                                                                                                             |

The landing page renders without Firebase credentials, but guestbook sign-in and `/api/uploads` remain locked until `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, and `NEXT_PUBLIC_FIREBASE_PROJECT_ID` are set.

---

## 4. Firebase Authentication Setup

1. Open the [Firebase Console](https://console.firebase.google.com/) and create (or select) a project.
2. Add a **Web** app (`</>`) to the project and copy its config values into `.env.local`:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
3. Go to **Authentication -> Sign-in method** and enable the **Google** provider.
4. Go to **Authentication -> Settings -> Authorized domains**:
   - Confirm `localhost` is listed for local development.
   - Add your production domain (e.g., your `workers.dev` subdomain or custom domain) before deploying.
5. **Sync the SpacetimeDB module config**:
   Open `spacetimedb/src/auth-config.ts` and set `FIREBASE_PROJECT_ID` to match `NEXT_PUBLIC_FIREBASE_PROJECT_ID`:

   ```ts
   export const FIREBASE_PROJECT_ID = "your-firebase-project-id";
   ```

   > **Important:** SpacetimeDB modules cannot read environment variables—`FIREBASE_PROJECT_ID` is compiled into the module. Whenever you change it, you must republish the SpacetimeDB module. Leaving it empty rejects all connections by design. Never put service account keys or secrets in this file.

### How token verification works

- **SpacetimeDB** verifies Firebase ID token signatures via Google's OIDC discovery document, and `spacetimedb/src/auth.ts` checks that `issuer` equals `https://securetoken.google.com/<FIREBASE_PROJECT_ID>` and `audience` includes `FIREBASE_PROJECT_ID`.
- **Cloudflare Worker (`/api/uploads`)** verifies `Authorization: Bearer <token>` in `lib/auth/verify-token.ts` using `jose` against Google's JWKS and `publicConfig.firebaseProjectId`.

---

## 5. SpacetimeDB Setup

### Local Development

1. Start the local SpacetimeDB server in a dedicated terminal:
   ```sh
   pnpm spacetime:start
   ```
2. Publish the module locally (in another terminal):
   ```sh
   pnpm spacetime:publish:local
   ```
   This runs `spacetime publish --server local --module-path spacetimedb vinext-starter --yes`.

### Schema & Reducer Changes

Whenever you edit tables or reducers in `spacetimedb/src/`:

1. Regenerate TypeScript client bindings in `lib/module_bindings/`:
   ```sh
   pnpm spacetime:generate
   ```
   Never hand-edit files in `lib/module_bindings/`. Commit regenerated bindings to git.
2. Run module tests:
   ```sh
   pnpm test:module
   ```
3. Build or republish the module (`pnpm spacetime:build`, `pnpm spacetime:publish:local`, or `pnpm spacetime:publish`).

### Production (SpacetimeDB Maincloud)

1. Authenticate the SpacetimeDB CLI:
   ```sh
   spacetime login
   ```
2. Publish to Maincloud:
   ```sh
   pnpm spacetime:publish
   ```
   This runs `spacetime publish --server maincloud --module-path spacetimedb vinext-starter`. If you use a different database name, update the script in `package.json` (or run `spacetime publish --server maincloud --module-path spacetimedb <your-db-name>`) and set `NEXT_PUBLIC_SPACETIMEDB_DB_NAME` and `NEXT_PUBLIC_SPACETIMEDB_URI` to match.

---

## 6. Alchemy & Cloudflare Setup

Cloudflare infrastructure is defined in `alchemy.run.ts` using `Alchemy.Stack("vinext-cloudflare-spacetimedb-starter", ...)`:

- `Cloudflare.R2.Bucket("Uploads")` — Bound as `UPLOADS` in the Worker.
- `Cloudflare.Website.Vinext` — Deploys the `vinext` app and automatically provisions/binds `VINEXT_KV_CACHE` and `CF_VERSION_METADATA`.
- `lib/env.ts` infers `VinextEnv` directly from `alchemy.run.ts` via `Cloudflare.InferEnv`.
- **Stage naming**: When `--stage prod` is passed (as in `deploy.yml` on `main`), the Worker is named `vinextspacetime`. Other stages (such as `pr-<number>`) use Alchemy's stage-scoped Worker naming.

### Local Alchemy Profile

Connect Alchemy to your Cloudflare account for local `plan`, `deploy`, and `destroy` commands (stored in `~/.alchemy/profiles.json`):

```sh
pnpm exec alchemy profile edit --add Cloudflare
```

### Local Development Server

Run the app locally with Alchemy (Vite HMR + local Worker and R2 bindings):

```sh
pnpm dev
```

Open `http://localhost:5173`. (Use `pnpm dev:vite` if you want Vite-only dev without Alchemy Worker bindings.)

You can check `/api/health` to verify whether the `UPLOADS` R2 binding and Firebase Auth configuration are active.

### Manual Deployment & Teardown

```sh
# Preview infrastructure changes
pnpm run plan

# Deploy (add `-- --stage prod` to target the production worker name)
pnpm run deploy

# Tear down the stack
pnpm run destroy
```

Make sure your production `.env.local` (or shell environment) has the production `NEXT_PUBLIC_*` values set before building/deploying manually.

---

## 7. GitHub Actions Secrets & Variables

The repository includes automated workflows in `.github/workflows/`. To enable deployments via GitHub Actions, configure the following in your GitHub repository under **Settings -> Secrets and variables -> Actions**.

### Repository Secrets (`secrets.*`)

| Secret                  | Used By                                  | Purpose                                                                                                          |
| ----------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`  | `deploy.yml` (`deploy` & `cleanup` jobs) | Cloudflare API token with permissions for Workers, R2, KV, and account resources managed by Alchemy.             |
| `CLOUDFLARE_ACCOUNT_ID` | `deploy.yml` (`deploy` & `cleanup` jobs) | Your Cloudflare Account ID.                                                                                      |
| `SPACETIMEDB_TOKEN`     | `deploy-spacetimedb.yml`                 | SpacetimeDB authentication token used by `spacetime login --token "$SPACETIMEDB_TOKEN"` to publish to Maincloud. |

### Repository Variables (`vars.*`)

All public build-time config values should be set as **Actions Variables** (not secrets) so `deploy.yml` and `deploy-spacetimedb.yml` can pass them during build and publish:

| Variable                           | Used By                                | Purpose                                                                                         |
| ---------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`             | `deploy.yml`                           | Production site URL (e.g., `https://vinextspacetime.<subdomain>.workers.dev` or custom domain). |
| `NEXT_PUBLIC_SPACETIMEDB_URI`      | `deploy.yml`                           | Maincloud WebSocket URI (`wss://...`).                                                          |
| `NEXT_PUBLIC_SPACETIMEDB_DB_NAME`  | `deploy.yml`, `deploy-spacetimedb.yml` | SpacetimeDB database name (defaults to `vinext-starter` in `deploy-spacetimedb.yml` if unset).  |
| `NEXT_PUBLIC_FIREBASE_API_KEY`     | `deploy.yml`                           | Firebase Web API key.                                                                           |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `deploy.yml`                           | Firebase Auth domain.                                                                           |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`  | `deploy.yml`                           | Firebase project ID.                                                                            |
| `NEXT_PUBLIC_FIREBASE_APP_ID`      | `deploy.yml`                           | Firebase Web App ID (optional).                                                                 |

### Included Workflows

| Workflow                                   | Trigger                                                                                                 | What It Does                                                                                                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/ci.yml`                 | Push to `main`, PRs (ignores `**.md`, `LICENSE`)                                                        | Runs `pnpm run ci` (`vp check && vp test && pnpm test:module && pnpm run build`).                                                                                           |
| `.github/workflows/deploy.yml`             | Push to `main`, non-draft PRs (ignores `**.md`, `LICENSE`, `.github/**`)                                | Runs `pnpm alchemy deploy --stage <stage> --yes` (`prod` on `main`, `pr-<number>` on PRs). Comments the preview URL on PRs and destroys preview stages when a PR is closed. |
| `.github/workflows/deploy-spacetimedb.yml` | Push to `main` touching `spacetimedb/**`, `pnpm-lock.yaml`, or the workflow itself; `workflow_dispatch` | Runs `pnpm run test:module`, installs SpacetimeDB CLI `v2.16.3`, and publishes to `maincloud` with `--delete-data=never --yes`.                                             |
| `.github/workflows/code-health.yml`        | Push to `main`, PRs (ignores `**.md`, `LICENSE`)                                                        | Runs Fallow and React Doctor checks.                                                                                                                                        |
| `.github/workflows/format.yml`             | PR labeled `ci:format`, `workflow_dispatch`                                                             | Formats the repo with `pnpm exec vp fmt` and commits the changes.                                                                                                           |

---

## 8. Common Gotchas (First-Time Setup)

- **Maincloud database name (`vinext-starter`)**: Both `package.json` (`spacetime:publish`) and `.github/workflows/deploy-spacetimedb.yml` default to `vinext-starter`. If you use a different database name on Maincloud, update `NEXT_PUBLIC_SPACETIMEDB_DB_NAME` in **both** `.env.local` and GitHub Actions `vars`, and pass your database name to `spacetime publish --server maincloud --module-path spacetimedb <your-db-name>`.
- **First production URL & Firebase Authorized Domains**: Before your first `prod` deploy, you may not know your exact `https://vinextspacetime.<subdomain>.workers.dev` URL. Either check your `workers.dev` subdomain in the Cloudflare dashboard beforehand or deploy once to get the URL, then set `NEXT_PUBLIC_SITE_URL`, add the domain under **Firebase Console -> Authentication -> Settings -> Authorized domains**, and redeploy so `vinext` inlines the final `NEXT_PUBLIC_SITE_URL`.
- **Cloudflare R2 & API token permissions**: Make sure **R2** is enabled on your Cloudflare account before deploying (so Alchemy can provision the `Uploads` bucket), and ensure `CLOUDFLARE_API_TOKEN` has permissions for **Workers**, **R2**, and **KV**.
- **Generated client bindings**: `lib/module_bindings/` is already committed to the repository, so you only need `pnpm spacetime:generate` after changing tables or reducers in `spacetimedb/src/`.

---

## 9. Verification Commands

Run these locally before pushing changes:

```sh
pnpm check         # Format, lint, and typecheck via Vite+ (vp check)
pnpm test          # App and utility tests (lib/**/*.test.ts)
pnpm test:module   # SpacetimeDB module tests (spacetimedb/)
pnpm run ci        # Full check + tests + build
```
