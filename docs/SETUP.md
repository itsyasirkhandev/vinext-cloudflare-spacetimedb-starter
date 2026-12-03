# Template setup guide

Step-by-step instructions for initializing, configuring, and deploying this starter template. Follow these steps in order when setting up a new project from this repository.

## Architecture summary

- **Web app and API**: `vinext` runs on Cloudflare Workers (`worker/index.ts`). It serves pages, `/api/health`, and authenticated R2 file uploads at `/api/uploads`.
- **Infrastructure**: `alchemy.run.ts` defines the Cloudflare stack (`Cloudflare.R2.Bucket("Uploads")` and `Cloudflare.Website.Vinext`). `lib/env.ts` infers `VinextEnv` directly from `alchemy.run.ts`.
- **Realtime backend**: `spacetimedb/src/` contains a SpacetimeDB 2.x TypeScript module with `user` and `message` tables plus reducers. Generated client bindings live in `lib/module_bindings/`.
- **Authentication**: Firebase Auth handles Google sign-in in the browser (`lib/auth/firebase.ts`, `components/app-providers.tsx`). Both the Worker (`lib/auth/verify-token.ts` via `jose`) and the SpacetimeDB module (`spacetimedb/src/auth.ts` via `ctx.senderAuth.jwt`) verify Firebase ID tokens against the configured Firebase project ID.

## Prerequisites

Confirm these tools and accounts exist before starting:

- Node.js `24.11.1+` or `26+` (Node 24 recommended).
- `pnpm` `10.34.9` (pinned in `package.json` `packageManager`).
- SpacetimeDB CLI (`spacetime`, v2.16.x) installed and available on `PATH`.
- A Firebase project with Firebase Authentication and the Google sign-in provider enabled.
- A Cloudflare account with Workers and R2 enabled.
- A SpacetimeDB Maincloud account for production database publishing.

Do not invent account credentials, project IDs, API keys, or Cloudflare tokens. Ask the user for any missing external values before writing them.

## Step 1: Install dependencies and replace template identifiers

1. Install packages and copy the environment file:

   ```sh
   pnpm install
   cp .env.example .env.local
   ```

   `pnpm install` runs the `prepare` script (`effect-tsgo patch` and `vp config --no-agent`).

2. Replace every hardcoded starter identifier so the new project does not collide with the template defaults:

| File | What to update | Current template value |
| --- | --- | --- |
| `package.json` | Package metadata (`name`, `description`, `homepage`, `bugs`, `repository`, `author`) and the database name in `spacetime:publish:local` and `spacetime:publish` | `vinext-cloudflare-spacetimedb-starter`, `vinext-starter` |
| `lib/site.ts` | `site.name`, `site.title`, `site.description`, `site.repository`, `site.keywords` | Starter metadata and repo URL |
| `alchemy.run.ts` | Stack name in `Alchemy.Stack(...)` and `prodWorkerName` when `--stage prod` is passed | `"vinext-cloudflare-spacetimedb-starter"`, `"vinextspacetime"` |
| `spacetimedb/src/auth-config.ts` | `FIREBASE_PROJECT_ID` | `"vinextspacetimestarter"` |
| `wrangler.jsonc` | Only needed if deploying via Wrangler or Cloudflare Workers Builds instead of Alchemy. Update `name`, `r2_buckets[0].bucket_name`, and `kv_namespaces[0].id` with your own resources. | `"vinextspacetime"`, template bucket name and KV ID |

Keep these Alchemy constraints intact in `alchemy.run.ts`:

- Keep `UPLOADS: Uploads` bound on `Vinext`.
- Do not bind `VINEXT_KV_CACHE` or `CF_VERSION_METADATA` manually. `Cloudflare.Website.Vinext` provisions and binds them automatically.

## Step 2: Configure Firebase Auth

1. In the Firebase Console, create or select a project and register a **Web** app.
2. Open **Authentication -> Sign-in method** and enable **Google**.
3. Open **Authentication -> Settings -> Authorized domains** and verify `localhost` is listed for local development. Add your deployed `*.workers.dev` domain and any custom production domain before testing production sign-in.
4. Fill in the Firebase keys in `.env.local`:

   ```dotenv
   NEXT_PUBLIC_FIREBASE_API_KEY=<web-api-key>
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=<project-id>.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=<project-id>
   NEXT_PUBLIC_FIREBASE_APP_ID=<optional-app-id>
   ```

5. Set `FIREBASE_PROJECT_ID` in `spacetimedb/src/auth-config.ts` to the exact same `<project-id>`.

Rules to keep in mind:

- `NEXT_PUBLIC_*` variables are public build-time values inlined by `vinext` into both browser and Worker bundles (`lib/config.ts`). Never put secrets or service account keys in `.env.local` or `auth-config.ts`.
- SpacetimeDB modules cannot read environment variables at runtime. `FIREBASE_PROJECT_ID` is compiled into the module, and an empty string rejects all connections.
- Always restart the dev server or rebuild after editing `.env.local`, and republish the SpacetimeDB module after editing `spacetimedb/src/auth-config.ts`.

## Step 3: Set up the SpacetimeDB backend

### Local development database

1. Start the local SpacetimeDB server in a separate terminal (listens on `ws://localhost:3000`):

   ```sh
   pnpm spacetime:start
   ```

2. Publish the module locally (uses the database name configured in `package.json`, default `vinext-starter`):

   ```sh
   pnpm spacetime:publish:local
   ```

3. Verify `.env.local` matches your local server and database name:

   ```dotenv
   NEXT_PUBLIC_SPACETIMEDB_URI=ws://localhost:3000
   NEXT_PUBLIC_SPACETIMEDB_DB_NAME=<your-db-name>
   ```

4. After any change to tables or reducers in `spacetimedb/src/`, regenerate client bindings and run module tests:

   ```sh
   pnpm spacetime:generate
   pnpm test:module
   ```

   Never edit files inside `lib/module_bindings/` by hand.

### Production database on Maincloud

1. Authenticate the SpacetimeDB CLI:

   ```sh
   spacetime login
   ```

   In CI or non-interactive environments, authenticate with a token instead:

   ```sh
   spacetime login --token "$SPACETIMEDB_TOKEN"
   ```

2. Confirm `spacetimedb/src/auth-config.ts` contains the production `FIREBASE_PROJECT_ID`.
3. Publish to Maincloud:

   ```sh
   pnpm spacetime:publish
   ```

   For non-interactive safe updates that never drop existing data:

   ```sh
   spacetime publish --server maincloud --module-path spacetimedb --delete-data=never --yes <your-db-name>
   ```

4. Use your Maincloud `wss://` endpoint (for example, `wss://maincloud.spacetimedb.com`) for `NEXT_PUBLIC_SPACETIMEDB_URI` and `<your-db-name>` for `NEXT_PUBLIC_SPACETIMEDB_DB_NAME` in production builds.

## Step 4: Run and verify locally

1. Start the full local stack with Alchemy (Vite HMR plus local Cloudflare Worker and R2 bindings):

   ```sh
   pnpm dev
   ```

   Use `pnpm run dev:vite` only when you need Vite without Alchemy Worker bindings.

2. Check `GET http://localhost:5173/api/health`. Confirm the response reports:

   - `"ok": true`
   - `"r2Bound": true`
   - `"authConfigured": true`
   - `spacetimedb.uri` and `spacetimedb.database` matching `.env.local`

3. Sign in with Google at `http://localhost:5173`, post and delete a guestbook message, and upload an attachment to verify Firebase Auth, SpacetimeDB, and R2 together.

4. Run the full local validation suite before deploying:

   ```sh
   pnpm run ci
   pnpm fallow
   pnpm react:doctor
   ```

## Step 5: Configure Alchemy and deploy to Cloudflare Workers

Alchemy manages the Cloudflare Worker, R2 bucket (`Uploads`), and `vinext` KV cache binding declared in `alchemy.run.ts`. During `alchemy dev` and `alchemy deploy`, `Cloudflare.Website.Vinext` automatically no-ops `@cloudflare/vite-plugin` in `vite.config.ts`.

1. Connect Alchemy to your Cloudflare account locally (saves credentials to `~/.alchemy/profiles.json`):

   ```sh
   pnpm exec alchemy profile edit --add Cloudflare
   ```

   For CI or token-based deploys, export `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` instead of using a local profile.

2. Export production `NEXT_PUBLIC_*` values before planning or deploying so `vinext` inlines the production values into the bundle:

   - `NEXT_PUBLIC_SITE_URL`: your production `https://` origin (used for canonical URLs, Open Graph, and sitemap).
   - `NEXT_PUBLIC_SPACETIMEDB_URI`: your Maincloud `wss://` endpoint.
   - `NEXT_PUBLIC_SPACETIMEDB_DB_NAME`: your Maincloud database name.
   - `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, and optional `NEXT_PUBLIC_FIREBASE_APP_ID`.

3. Preview the infrastructure diff:

   ```sh
   pnpm exec alchemy plan --stage prod
   ```

   Use `pnpm run plan` for a default non-prod stage.

4. Deploy the stack:

   ```sh
   pnpm exec alchemy deploy --stage prod
   ```

   Use `pnpm run deploy` for a default non-prod stage. To tear down a non-prod stage, run `pnpm exec alchemy destroy --stage <stage>` (or `pnpm run destroy`). Never run destroy against `prod` unless intentionally deleting the live deployment.

5. Post-deploy verification:

   - Add the deployed Worker URL (`https://<worker>.<subdomain>.workers.dev` or your custom domain) to Firebase Authentication -> Settings -> Authorized domains.
   - Request `GET https://<deployed-origin>/api/health` and verify `ok: true`, `r2Bound: true`, `authConfigured: true`, and the Maincloud SpacetimeDB values.
   - Test Google sign-in, realtime message posting/deletion, and `/api/uploads` on the live URL.

## Step 6: Configure GitHub Actions CI/CD

Five workflows are already included under `.github/workflows/`:

- `ci.yml`: runs `pnpm run ci` on pushes to `main` and pull requests.
- `code-health.yml`: runs Fallow and React Doctor checks.
- `deploy.yml`: deploys `--stage prod` on pushes to `main`, and deploys `--stage pr-<number>` when a non-draft PR has the `preview` label (destroying the preview stage when the PR closes).
- `deploy-spacetimedb.yml`: tests and publishes `spacetimedb/` to Maincloud on pushes to `main` that modify `spacetimedb/**` or `pnpm-lock.yaml`, or via manual `workflow_dispatch`.
- `format.yml`: runs `vp fmt` and pushes formatting fixes when a PR has the `ci:format` label or via `workflow_dispatch`.

To activate automated deployments, configure these settings in **GitHub Repository Settings -> Secrets and variables -> Actions**:

### Repository secrets

| Secret | Used by |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | `deploy.yml` |
| `CLOUDFLARE_ACCOUNT_ID` | `deploy.yml` |
| `SPACETIMEDB_TOKEN` | `deploy-spacetimedb.yml` |

### Repository variables

| Variable | Used by |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `deploy.yml` |
| `NEXT_PUBLIC_SPACETIMEDB_URI` | `deploy.yml` |
| `NEXT_PUBLIC_SPACETIMEDB_DB_NAME` | `deploy.yml`, `deploy-spacetimedb.yml` |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | `deploy.yml` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `deploy.yml` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `deploy.yml` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `deploy.yml` (optional) |

## Troubleshooting

- **`authConfigured: false` in `/api/health` or locked guestbook**: Check that `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, and `NEXT_PUBLIC_FIREBASE_PROJECT_ID` are set in `.env.local`, then restart `pnpm dev`.
- **`r2Bound: false` locally**: You are running `pnpm run dev:vite` instead of `pnpm dev` (`alchemy dev`).
- **SpacetimeDB rejects login with `Unauthorized: unexpected token issuer` or `token was issued for a different project`**: `FIREBASE_PROJECT_ID` in `spacetimedb/src/auth-config.ts` does not match `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, or the module was not republished after editing `auth-config.ts`.
- **Firebase `auth/unauthorized-domain` error**: Add the current origin (`localhost`, `*.workers.dev`, or custom domain) under Firebase Authentication -> Settings -> Authorized domains.
- **Type errors in client code after changing SpacetimeDB schema**: Run `pnpm spacetime:generate` and commit the updated `lib/module_bindings/` files.
- **Security notes before going live**: R2 attachment URLs (`/api/uploads/<id>`) are public to anyone who has the UUID key, allowed MIME types are validated from the client-provided `File.type`, and SpacetimeDB `user` and `message` tables are public. Add authorization checks, file scanning, and cleanup before storing sensitive data.
