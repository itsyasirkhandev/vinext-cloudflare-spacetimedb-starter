import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import * as Effect from "effect/Effect";

const stageIndex = process.argv.indexOf("--stage");
const stage = stageIndex !== -1 ? process.argv[stageIndex + 1] : undefined;
const prodWorkerName = stage === "prod" ? "vinextspacetime" : undefined;

/** R2 bucket for authenticated guestbook file uploads. */
const Uploads = Cloudflare.R2.Bucket("Uploads");

/**
 * vinext application deployed to Cloudflare Workers via Alchemy.
 * Do not bind `VINEXT_KV_CACHE` or `CF_VERSION_METADATA` — `Website.Vinext`
 * provisions and binds them automatically.
 */
class Vinext extends Cloudflare.Website.Vinext<Vinext>()("Vinext", {
  ...(prodWorkerName ? { name: prodWorkerName } : {}),
  memo: {
    lockfile: true,
    include: [
      "app/**",
      "components/**",
      "lib/**",
      "worker/**",
      "next.config.ts",
      "postcss.config.mjs",
      "package.json",
      "vite.config.ts",
      "tsconfig.json",
    ],
  },
  env: {
    UPLOADS: Uploads,
  },
}) {}

export type VinextEnv = Cloudflare.InferEnv<typeof Vinext>;

export default Alchemy.Stack(
  "vinext-cloudflare-spacetimedb-starter",
  {
    providers: Cloudflare.providers(),
    state: Cloudflare.state(),
  },
  Effect.gen(function* () {
    const site = yield* Vinext;

    return {
      url: site.url,
    };
  }),
);
