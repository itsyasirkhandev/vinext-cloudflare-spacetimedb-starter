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
];

export default defineConfig({
  fmt: { ignorePatterns: generated, printWidth: 100 },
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
  // Alchemy's `Cloudflare.Website.Vinext` injects its own Cloudflare Vite plugin
  // during `alchemy dev` and `alchemy deploy`; do not register `@cloudflare/vite-plugin`.
  plugins: lazyPlugins(() => [vinext()]),
});
