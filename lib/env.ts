import * as cf from "cloudflare:workers";
import type { VinextEnv } from "@/alchemy.run.ts";

declare global {
  interface Env extends VinextEnv {}
}

declare module "cloudflare:workers" {
  namespace Cloudflare {
    interface Env extends VinextEnv {}
  }
}

/**
 * Typed Cloudflare Worker bindings inferred directly from `alchemy.run.ts`.
 * Uses a Proxy so reading bindings works safely across SSR, RSC, and local `alchemy dev`.
 */
export const env: VinextEnv = new Proxy({} as VinextEnv, {
  get(_, prop) {
    return cf.env[prop as keyof typeof cf.env];
  },
});
