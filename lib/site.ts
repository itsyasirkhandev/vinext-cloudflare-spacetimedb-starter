import { publicConfig } from "@/lib/config";

export const site = {
  name: "vinext + SpacetimeDB",
  title: "vinext + SpacetimeDB starter for Cloudflare Workers",
  description:
    "Open-source TypeScript starter combining vinext on Cloudflare Workers, a SpacetimeDB realtime backend, Firebase Google sign-in, Cloudflare R2 uploads, Effect, and Alchemy CI/CD.",
  url: publicConfig.siteUrl,
  repository: "https://github.com/itsyasirkhandev/vinext-cloudflare-spacetimedb-starter",
  issuesUrl: "https://github.com/itsyasirkhandev/vinext-cloudflare-spacetimedb-starter/issues",
  keywords: [
    "vinext",
    "Cloudflare Workers",
    "Cloudflare R2",
    "SpacetimeDB",
    "Firebase Auth",
    "Google sign-in",
    "Effect TypeScript",
    "Alchemy",
    "shadcn/ui",
    "Tailwind CSS",
    "Vite+",
    "Next.js on Cloudflare",
    "realtime starter template",
  ],
} as const;
