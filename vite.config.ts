import { cloudflare } from "@cloudflare/vite-plugin";
import { recommended } from "@effect/tsgo/oxlint-presets";
import { defineConfig, lazyPlugins } from "vite-plus";
import vinext from "vinext";

const generated = [
  "lib/module_bindings/**",
  "spacetimedb/dist/**",
  ".alchemy/**",
  ".cloudflare/**",
  "dist/**",
  ".vinext/**",
  "repos/**",
  ".agents/**",
];

export default defineConfig({
  fmt: { ignorePatterns: [...generated, ".github/workflows/**"], printWidth: 100 },
  staged: {
    "*": "vp check --fix",
  },
  lint: {
    extends: [recommended],
    ignorePatterns: generated,
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    // SpacetimeDB module tests live in spacetimedb/ and run with `pnpm test:module`.
    include: ["lib/**/*.test.ts"],
  },
  build: {
    rolldownOptions: {
      external: ["cloudflare:workers"],
    },
  },
  // Register `@cloudflare/vite-plugin` so `vp build` and `wrangler preview` work in
  // Cloudflare Workers Builds; Alchemy's `Cloudflare.Website.Vinext` automatically
  // no-ops it during `alchemy dev` and `alchemy deploy`.
  plugins: lazyPlugins(() => [
    vinext(),
    cloudflare({
      viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
    }),
  ]),
});
