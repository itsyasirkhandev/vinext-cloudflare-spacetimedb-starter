# Agents

## Vendored Repositories

This project vendors external repositories under `@repos/`.

- Use vendored repositories as read-only reference material when working with related libraries.
- Prefer examples and patterns from the vendored source code over generated guesses or web search results.
- Do not edit files under `@repos/` unless explicitly asked.
- Do not import from `@repos/` — application code should continue importing from normal package dependencies.

### Effect

This project uses Effect v4 (`effect` and `@effect/platform-node`).

- Always read `@repos/effect/LLMS.md` before writing any Effect code.
- Inspect `@repos/effect/` for examples of idiomatic usage, tests, module structure, and API design. Treat it as the source of truth for Effect patterns.

## Tooling & Commands (Vite+)

This repo uses **Vite+ (`vp`)** configured in `vite.config.ts` (formatting, type-aware `oxlint` + `@effect/tsgo` rules, `tsgo` typechecking, testing, and builds). Do not run `tsc`, `eslint`, `prettier`, or `vitest` directly.

- `pnpm dev` — Full local dev via `alchemy dev` (Vite HMR + Cloudflare Worker/R2 bindings). Use `pnpm dev:vite` (`vp dev .`) for Vite-only dev.
- `pnpm check` — Run `vp check` (format, lint, and typecheck in one pass); use `vp check --fix` to auto-fix.
- `pnpm fmt` / `pnpm lint` — Run `vp fmt` or `vp lint` individually.
- `pnpm test` — Run app/lib tests (`lib/**/*.test.ts`) via `vp test`.
- `pnpm test:module` — Run SpacetimeDB module tests in `spacetimedb/`.
- `pnpm run ci` — Full validation (`vp check && vp test && pnpm test:module && pnpm run build`).
- `pnpm fallow` / `pnpm react:doctor` — Run dead-code and React health checks.

## SpacetimeDB

This project uses SpacetimeDB 2.x (`spacetimedb/src/` for the TypeScript module and `lib/module_bindings/` for generated client bindings).

- Use the official SpacetimeDB agent skills in `.agents/skills/` (install or update with `pnpm spacetime:skills`, or globally via `https://spacetimedb.com/agent-setup.md`).
- When the skills disagree with the project's installed SDK or generated bindings, follow the installed SDK and bindings.
- Project-level MCP is configured in `.mcp.json` (`spacetime mcp`). Keep `call` and `sql` actions gated on user approval.
- Never hand-edit `lib/module_bindings/`; regenerate it with `pnpm spacetime:generate` after module schema or reducer changes.

## Alchemy

- Cloudflare infrastructure is defined in `alchemy.run.ts` (`Cloudflare.Website.Vinext`, `Cloudflare.R2.Bucket`) with typed Worker bindings inferred in `lib/env.ts` via `Cloudflare.InferEnv`.
- Check `https://alchemy.run/llms.txt` before guessing Alchemy v2 APIs.

## Template Setup

- When initializing, customizing, or deploying this starter template (Firebase Auth, SpacetimeDB local or Maincloud, Alchemy, Cloudflare Workers, R2, or GitHub Actions CI/CD), read `@docs/SETUP.md` first.
