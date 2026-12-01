import { StarterApp } from "@/components/starter-app";
import { ThemeToggle } from "@/components/theme-toggle";
import { serializeJsonForHtml } from "@/lib/json-ld";
import { site } from "@/lib/site";

const runtimeFlow = [
  {
    step: "01",
    layer: "Browser + vinext",
    file: "app/page.tsx",
    note: "App Router pages compiled by Vite and served from Cloudflare Workers.",
  },
  {
    step: "02",
    layer: "Worker routes + R2",
    file: "app/api/uploads/route.ts",
    note: "Verifies Firebase ID tokens with Effect before storing attachments in R2.",
  },
  {
    step: "03",
    layer: "SpacetimeDB module",
    file: "spacetimedb/src/index.ts",
    note: "Handles tables, reducers, and live WebSocket subscriptions in TypeScript.",
  },
  {
    step: "04",
    layer: "Alchemy + Actions",
    file: "alchemy.run.ts",
    note: "Deploys production on main and isolated PR preview stages on pull requests.",
  },
] as const;

const stackLedger = [
  {
    category: "Frontend",
    name: "vinext + Vite+",
    detail:
      "Runs the Next.js App Router API on Vite and bundles directly for Cloudflare Workers with automatic KV caching.",
  },
  {
    category: "Realtime data",
    name: "SpacetimeDB",
    detail:
      "Stores guestbook messages and user profiles in typed tables, syncing reducer writes over WebSockets without a separate REST layer.",
  },
  {
    category: "Authentication",
    name: "Firebase Auth",
    detail:
      "Google sign-in issues JWT ID tokens verified on both the Cloudflare Worker upload route and the SpacetimeDB module.",
  },
  {
    category: "File storage",
    name: "Cloudflare R2",
    detail:
      "Stores authenticated image and PDF uploads (up to 5 MB) behind a Worker route bound to the UPLOADS bucket.",
  },
  {
    category: "Validation",
    name: "Effect TypeScript",
    detail:
      "Validates build-time configuration, upload payloads, and Worker error paths with Schema instead of ad-hoc runtime checks.",
  },
  {
    category: "Deployment",
    name: "Alchemy + GitHub Actions",
    detail:
      "Declares the Worker and R2 bucket in TypeScript, tracks state remotely in Cloudflare, and tears down PR previews on merge.",
  },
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
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a
            href="#main-content"
            className="inline-flex min-h-11 items-center gap-2.5 font-heading text-base font-bold tracking-tight text-foreground"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 32 32"
              aria-hidden="true"
              className="shrink-0"
            >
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
          </a>

          <div className="flex items-center gap-1 sm:gap-2">
            <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
              <a
                href="#demo"
                className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
              >
                Live demo
              </a>
              <a
                href="#stack"
                className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
              >
                Stack
              </a>
              <a
                href={site.repository}
                className="hidden min-h-11 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground sm:inline-flex"
              >
                GitHub
              </a>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-24 sm:pb-24">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
              <p className="inline-flex items-center gap-2.5 text-sm font-medium text-brand">
                <span className="h-0.5 w-6 bg-brand" aria-hidden="true" />
                Open-source Cloudflare Workers starter
              </p>

              <h1 className="font-heading text-[clamp(2.125rem,1.45rem+2.4vw,3.375rem)] leading-[1.08] font-bold tracking-tight text-foreground">
                Realtime web apps on Cloudflare Workers and SpacetimeDB
              </h1>

              <p className="max-w-prose text-base leading-relaxed text-muted-foreground sm:text-lg">
                Start from one TypeScript repository that connects vinext on Cloudflare Workers to
                a SpacetimeDB module, Firebase Google sign-in, Cloudflare R2 uploads, and automated
                Alchemy preview deploys.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#demo"
                  className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 text-sm font-semibold text-brand-foreground transition-opacity duration-150 hover:opacity-90 active:opacity-80"
                >
                  Try the live guestbook
                </a>
                <a
                  href={site.repository}
                  className="inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted active:bg-secondary"
                >
                  Browse the GitHub repo
                </a>
              </div>
            </div>

            <aside
              aria-label="Request and deployment flow"
              className="min-w-0 rounded-lg border border-border bg-card p-6 lg:col-span-5"
            >
              <div className="flex items-baseline justify-between gap-2 border-b border-border pb-4">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  How this repo is wired
                </h2>
                <span className="text-xs font-medium text-muted-foreground">4 layers</span>
              </div>

              <ol className="divide-y divide-border">
                {runtimeFlow.map((item) => (
                  <li key={item.step} className="flex gap-4 py-4 first:pt-4 last:pb-0">
                    <span className="font-heading text-sm font-bold text-brand tabular-nums">
                      {item.step}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                        <p className="text-sm font-semibold text-foreground">{item.layer}</p>
                        <code className="break-all text-xs text-muted-foreground">{item.file}</code>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {item.note}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </section>

        <section
          id="demo"
          aria-labelledby="demo-heading"
          className="border-y border-border bg-muted/60 py-16 sm:py-20"
        >
          <div className="mx-auto grid max-w-5xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
            <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">
              <h2
                id="demo-heading"
                className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                Live guestbook
              </h2>
              <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
                Sign in with Google to exercise the full stack in one place: Firebase issues an ID
                token, the Worker verifies it for R2 uploads, and SpacetimeDB broadcasts each
                message over WebSockets.
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Messages and attachments posted here are public. You can delete your own messages at
                any time.
              </p>
            </div>

            <div className="min-w-0 lg:col-span-8">
              <StarterApp />
            </div>
          </div>
        </section>

        <section
          id="stack"
          aria-labelledby="stack-heading"
          className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
        >
          <div className="flex flex-col gap-3 pb-10">
            <h2
              id="stack-heading"
              className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              What ships in the template
            </h2>
            <p className="max-w-prose text-base text-muted-foreground">
              Every piece below is configured in the repository, covered by CI checks, and ready to
              deploy through GitHub Actions.
            </p>
          </div>

          <dl className="divide-y divide-border border-y border-border">
            {stackLedger.map((item) => (
              <div
                key={item.name}
                className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
              >
                <dt className="text-xs font-semibold tracking-wide text-brand uppercase sm:col-span-3">
                  {item.category}
                </dt>
                <dd className="font-heading text-base font-semibold text-foreground sm:col-span-3">
                  {item.name}
                </dd>
                <dd className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:col-span-6">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            <span className="font-medium text-foreground">{site.name}</span>, released under the
            Apache-2.0 license.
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
