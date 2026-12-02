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

#### Managing the Effect Subtree

Add the Effect repository locally if `@repos/effect` is not yet vendored:

```sh
git subtree add \
  --prefix=repos/effect \
  https://github.com/Effect-TS/effect.git \
  main \
  --squash
```

Pull upstream updates into the vendored subtree:

```sh
git subtree pull \
  --prefix=repos/effect \
  https://github.com/Effect-TS/effect.git \
  main \
  --squash
```
