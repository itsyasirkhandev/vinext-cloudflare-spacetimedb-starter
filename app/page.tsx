import { StarterApp } from "@/components/starter-app";
import { ThemeToggle } from "@/components/theme-toggle";
import { serializeJsonForHtml } from "@/lib/json-ld";
import { site } from "@/lib/site";

const stack = [
  {
    role: "Router",
    name: "vinext",
    path: "app/page.tsx",
    detail: "Next.js App Router API running on Vite and deployed to Cloudflare Workers.",
  },
  {
    role: "Database",
    name: "SpacetimeDB",
    path: "spacetimedb/src/index.ts",
    detail: "Realtime tables and TypeScript server module with typed client bindings.",
  },
  {
    role: "Auth",
    name: "Firebase Auth",
    path: "lib/auth/firebase.ts",
    detail: "Google sign-in issuing ID tokens verified in Worker routes and SpacetimeDB.",
  },
  {
    role: "Storage",
    name: "Cloudflare R2",
    path: "app/api/uploads/route.ts",
    detail: "Authenticated file uploads served back through a dedicated Worker route.",
  },
  {
    role: "Validation",
    name: "Effect",
    path: "lib/uploads/shared.ts",
    detail: "Typed errors and Schema validation shared across Worker routes and the browser.",
  },
  {
    role: "Interface",
    name: "shadcn/ui + Tailwind",
    path: "components/ui/",
    detail: "Accessible primitives styled with Tailwind CSS v4 and CSS custom properties.",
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
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="border-b border-border bg-background">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6">
          <a
            href="/"
            className="inline-flex min-h-11 min-w-0 items-center gap-2.5 rounded-md text-sm font-semibold tracking-tight text-foreground transition-colors hover:text-primary"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground"
            >
              <svg viewBox="0 0 32 32" className="size-4" fill="none">
                <path
                  d="M8 10l8 13 8-13"
                  stroke="currentColor"
                  strokeWidth="3.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="truncate">{site.name}</span>
          </a>

          <nav aria-label="Primary" className="flex shrink-0 items-center gap-2 sm:gap-3">
            <a
              href={site.repository}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              GitHub<span className="hidden sm:inline">&nbsp;source</span>
            </a>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-8 sm:gap-12 sm:px-6 sm:py-12"
      >
        <script
          type="application/ld+json"
          // Escape HTML-significant characters even if metadata later becomes user-controlled.
          dangerouslySetInnerHTML={{ __html: serializeJsonForHtml(jsonLd) }}
        />

        <section aria-labelledby="hero-heading" className="border-b border-border pb-8 sm:pb-10">
          <div className="max-w-3xl">
            <h1
              id="hero-heading"
              className="text-[clamp(1.875rem,1.35rem+2.2vw,3rem)] leading-[1.12] font-semibold tracking-tight text-foreground"
            >
              Realtime apps on Cloudflare Workers with vinext and SpacetimeDB
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              {site.description}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#demo"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Open live guestbook
              </a>
              <a
                href={site.repository}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-input bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Browse repository
              </a>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:items-start lg:gap-12">
          <section
            id="demo"
            aria-labelledby="demo-heading"
            className="flex min-w-0 scroll-mt-6 flex-col gap-4"
          >
            <div className="flex flex-col gap-1">
              <h2 id="demo-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">
                Live guestbook
              </h2>
              <p className="text-sm text-muted-foreground">
                Authenticated with Google, synced through SpacetimeDB, and backed by Cloudflare R2.
              </p>
            </div>
            <StarterApp />
          </section>

          <aside aria-labelledby="stack-heading" className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h2 id="stack-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">
                Stack ledger
              </h2>
              <p className="text-sm text-muted-foreground">
                {stack.length} core packages wired into this starter repository.
              </p>
            </div>

            <dl className="divide-y divide-border border-y border-border">
              {stack.map((item) => (
                <div
                  key={item.name}
                  className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4"
                >
                  <dt className="font-mono text-xs tracking-wide text-primary uppercase">
                    {item.role}
                  </dt>
                  <dd className="min-w-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <p className="text-sm font-medium text-foreground">{item.name}</p>
                      <code className="font-mono text-xs text-muted-foreground">{item.path}</code>
                    </div>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>

            <details className="rounded-lg border border-border bg-card px-4 py-2 text-sm shadow-[0_1px_2px_rgb(20_20_19/0.05)] dark:shadow-none">
              <summary className="flex min-h-11 items-center font-medium text-foreground">
                Local configuration and dev
              </summary>
              <ul className="mt-1 mb-2 flex flex-col gap-2 text-muted-foreground">
                <li>
                  <code className="font-mono text-xs break-all text-foreground">.env.local</code>{" "}
                  holds the public Firebase Auth keys and SpacetimeDB connection URI.
                </li>
                <li>
                  <code className="font-mono text-xs break-all text-foreground">
                    spacetimedb/src/auth-config.ts
                  </code>{" "}
                  sets{" "}
                  <code className="font-mono text-xs break-all text-foreground">
                    FIREBASE_PROJECT_ID
                  </code>{" "}
                  for token verification.
                </li>
                <li>
                  Run{" "}
                  <code className="font-mono text-xs text-foreground">pnpm spacetime:start</code>,{" "}
                  <code className="font-mono text-xs text-foreground">
                    pnpm spacetime:publish:local
                  </code>
                  , then <code className="font-mono text-xs text-foreground">pnpm dev</code>. Check
                  Worker status at{" "}
                  <a
                    href="/api/health"
                    className="font-mono text-xs text-primary underline underline-offset-4"
                  >
                    /api/health
                  </a>
                  .
                </li>
              </ul>
            </details>
          </aside>
        </div>
      </main>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-muted-foreground sm:px-6">
          <a
            href={`${site.repository}/blob/main/LICENSE`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center underline underline-offset-4 transition-colors hover:text-foreground"
          >
            Apache-2.0 License
          </a>
          <a
            href={site.repository}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center font-medium break-all text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            itsyasirkhandev/vinext-cloudflare-spacetimedb-starter
          </a>
        </div>
      </footer>
    </div>
  );
}
