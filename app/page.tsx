import { StarterApp } from "@/components/starter-app";
import { ThemeToggle } from "@/components/theme-toggle";
import { serializeJsonForHtml } from "@/lib/json-ld";
import { site } from "@/lib/site";

const runtimeBoundaries = [
  {
    index: "01",
    label: "App Router",
    path: "app/page.tsx",
    summary: "vinext compiles React Server Components for Cloudflare Workers.",
  },
  {
    index: "02",
    label: "Upload Worker",
    path: "app/api/uploads/route.ts",
    summary: "Checks Firebase ID tokens with Effect before writing to R2.",
  },
  {
    index: "03",
    label: "Realtime Module",
    path: "spacetimedb/src/index.ts",
    summary: "TypeScript tables and reducers synced over WebSockets.",
  },
  {
    index: "04",
    label: "Infra & Previews",
    path: "alchemy.run.ts",
    summary: "Provisions Workers, KV, R2, and ephemeral PR stages.",
  },
] as const;

const architectureSpecs = [
  {
    layer: "Runtime",
    tool: "vinext + Vite+",
    spec: "Reimplements the Next.js App Router API on Vite and bundles directly for Cloudflare Workers with automatic KV caching.",
  },
  {
    layer: "Database",
    tool: "SpacetimeDB",
    spec: "Stores guestbook messages and user records in typed tables and pushes reducer updates to subscribed clients over WebSockets.",
  },
  {
    layer: "Auth",
    tool: "Firebase Auth",
    spec: "Google sign-in mints JWT ID tokens verified on both the Cloudflare Worker upload route and the SpacetimeDB module.",
  },
  {
    layer: "Storage",
    tool: "Cloudflare R2",
    spec: "Stores authenticated PNG, JPEG, WebP, GIF, and PDF uploads up to 5 MB behind the UPLOADS Worker binding.",
  },
  {
    layer: "Validation",
    tool: "Effect",
    spec: "Parses build-time config, upload payloads, and Worker error paths with Schema and typed errors.",
  },
  {
    layer: "CI/CD",
    tool: "Alchemy + GitHub Actions",
    spec: "Deploys prod on main, spins up isolated pr-<number> Workers on pull requests, and destroys previews when PRs close.",
  },
] as const;

const workflowCommands = [
  { label: "Install", cmd: "pnpm install" },
  { label: "Local dev", cmd: "pnpm run dev" },
  { label: "Publish module", cmd: "pnpm run spacetime:publish" },
  { label: "Deploy stack", cmd: "pnpm run deploy" },
] as const;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: site.title,
  description: site.description,
  codeRepository: site.repository,
  license: "https://www.apache.org/licenses/LICENSE-2.0",
  programmingLanguage: "TypeScript",
  keywords: site.keywords.join(", "),
};

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        // Escape HTML-significant characters even if metadata later becomes user-controlled.
        dangerouslySetInnerHTML={{ __html: serializeJsonForHtml(jsonLd) }}
      />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-brand-foreground"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 border-x border-border px-4 py-2.5 sm:px-6">
          <a
            href="#main-content"
            className="inline-flex min-h-11 items-center gap-2.5 font-heading text-sm font-bold tracking-tight text-foreground sm:text-base"
          >
            <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
              <rect width="32" height="32" rx="7" fill="#f38020" />
              <path
                d="M9 10l7 12 7-12"
                fill="none"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{site.name}</span>
            <span className="hidden font-mono text-xs font-normal text-muted-foreground md:inline">
              / workbench
            </span>
          </a>

          <div className="flex items-center gap-1 sm:gap-2">
            <nav aria-label="Primary" className="flex items-center gap-1">
              <a
                href="#workbench"
                className="inline-flex min-h-11 items-center rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground sm:px-3 sm:text-sm"
              >
                Sandbox
              </a>
              <a
                href="#architecture"
                className="inline-flex min-h-11 items-center rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground sm:px-3 sm:text-sm"
              >
                Architecture
              </a>
              <a
                href="#commands"
                className="hidden min-h-11 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground md:inline-flex"
              >
                Commands
              </a>
              <a
                href={site.repository}
                className="hidden min-h-11 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground sm:inline-flex"
              >
                GitHub
              </a>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section
          id="workbench"
          aria-labelledby="workbench-heading"
          className="mx-auto max-w-7xl border-x border-b border-border"
        >
          <div className="grid lg:grid-cols-12 lg:divide-x lg:divide-border">
            <div className="flex min-w-0 flex-col justify-between gap-8 p-6 sm:p-8 lg:col-span-5 lg:p-10">
              <div className="flex flex-col gap-5">
                <p className="font-mono text-xs font-medium text-brand">
                  Cloudflare Workers + SpacetimeDB
                </p>
                <h1
                  id="workbench-heading"
                  className="font-heading text-[clamp(1.875rem,1.35rem+1.8vw,2.75rem)] leading-[1.1] font-bold tracking-tight text-foreground"
                >
                  Realtime Cloudflare Workers starter
                </h1>
                <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
                  A TypeScript workbench pairing vinext on Cloudflare Workers with a SpacetimeDB
                  backend, Firebase Google sign-in, Cloudflare R2 uploads, and Alchemy preview
                  deploys.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={site.repository}
                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-brand-foreground transition-opacity duration-150 hover:opacity-90 active:opacity-80"
                  >
                    Clone from GitHub
                  </a>
                  <a
                    href="#commands"
                    className="inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-secondary px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted active:opacity-85"
                  >
                    Run locally
                  </a>
                </div>
              </div>

              <div className="border-t border-border pt-6">
                <p className="mb-3 font-mono text-xs font-medium text-muted-foreground">
                  RUNTIME BOUNDARIES
                </p>
                <ol className="divide-y divide-border border-y border-border">
                  {runtimeBoundaries.map((item) => (
                    <li key={item.index} className="flex gap-3 py-3">
                      <span className="font-mono text-xs font-semibold text-brand tabular-nums">
                        {item.index}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-sm font-medium text-foreground">{item.label}</span>
                          <code className="rounded-sm bg-secondary px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                            {item.path}
                          </code>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {item.summary}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="flex min-w-0 flex-col bg-card lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/60 px-6 py-3 sm:px-8">
                <span className="font-mono text-xs font-semibold text-foreground">
                  LIVE SANDBOX · GUESTBOOK
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  Firebase Auth + R2 + SpacetimeDB
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-center p-6 sm:p-8 lg:p-10">
                <StarterApp />
              </div>
            </div>
          </div>
        </section>

        <section
          id="architecture"
          aria-labelledby="architecture-heading"
          className="mx-auto max-w-7xl border-x border-b border-border"
        >
          <div className="grid lg:grid-cols-12 lg:divide-x lg:divide-border">
            <div className="flex flex-col gap-3 p-6 sm:p-8 lg:col-span-4 lg:p-10">
              <p className="font-mono text-xs font-medium text-brand">STACK SPECIFICATION</p>
              <h2
                id="architecture-heading"
                className="font-heading text-2xl font-bold tracking-tight text-foreground"
              >
                Wired end to end
              </h2>
              <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                Every layer in this repository is typed, covered by Vitest and Fallow checks, and
                deployed with Alchemy.
              </p>
            </div>

            <dl className="divide-y divide-border lg:col-span-8">
              {architectureSpecs.map((item) => (
                <div
                  key={item.tool}
                  className="grid gap-1.5 p-6 sm:grid-cols-12 sm:items-baseline sm:gap-4 sm:px-8"
                >
                  <dt className="font-mono text-xs font-medium text-brand sm:col-span-3">
                    {item.layer}
                  </dt>
                  <dd className="font-heading text-sm font-semibold text-foreground sm:col-span-3">
                    {item.tool}
                  </dd>
                  <dd className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:col-span-6">
                    {item.spec}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section
          id="commands"
          aria-labelledby="commands-heading"
          className="mx-auto max-w-7xl border-x border-b border-border bg-card"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-6 py-4 sm:px-8">
            <h2
              id="commands-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              Local and deploy commands
            </h2>
            <span className="font-mono text-xs text-muted-foreground">package.json</span>
          </div>
          <ol className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
            {workflowCommands.map((step, index) => (
              <li key={step.cmd} className="flex flex-col gap-2 p-5 sm:p-6">
                <span className="font-mono text-xs text-muted-foreground">
                  0{index + 1} · {step.label}
                </span>
                <code className="break-all rounded-sm border border-border bg-background px-2.5 py-2 font-mono text-xs text-foreground">
                  {step.cmd}
                </code>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-7xl border-x border-border bg-background">
        <div className="flex flex-col gap-3 px-6 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            <span className="font-medium text-foreground">{site.name}</span> · Apache-2.0 license
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={site.repository}
              className="inline-flex min-h-11 items-center underline underline-offset-4 transition-colors duration-150 hover:text-foreground"
            >
              Source code
            </a>
            <a
              href={site.issuesUrl}
              className="inline-flex min-h-11 items-center underline underline-offset-4 transition-colors duration-150 hover:text-foreground"
            >
              Report an issue
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
