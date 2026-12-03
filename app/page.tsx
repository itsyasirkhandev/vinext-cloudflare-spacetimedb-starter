import { StarterApp } from "@/components/starter-app";
import { ThemeToggle } from "@/components/theme-toggle";
import { serializeJsonForHtml } from "@/lib/json-ld";
import { site } from "@/lib/site";

const stack = [
  {
    role: "Router",
    name: "vinext",
    detail: "Next.js App Router API running on Vite and deployed to Cloudflare Workers.",
  },
  {
    role: "Database",
    name: "SpacetimeDB",
    detail: "Realtime tables and TypeScript server module with typed client bindings.",
  },
  {
    role: "Auth",
    name: "Firebase Auth",
    detail: "Google sign-in issuing ID tokens verified in Worker routes and SpacetimeDB.",
  },
  {
    role: "Storage",
    name: "Cloudflare R2",
    detail: "Authenticated file uploads served back through a dedicated Worker route.",
  },
  {
    role: "Validation",
    name: "Effect",
    detail: "Typed errors and Schema validation shared across Worker routes and the browser.",
  },
  {
    role: "Interface",
    name: "shadcn/ui + Tailwind",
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
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <span className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-foreground">
            <span
              aria-hidden="true"
              className="inline-flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground"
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
            <span>{site.name}</span>
          </span>

          <nav aria-label="Primary" className="flex items-center gap-3">
            <a
              href={site.repository}
              className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:min-h-9"
            >
              GitHub source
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

        <section
          aria-labelledby="hero-heading"
          className="max-w-3xl border-b border-border pb-8 sm:pb-10"
        >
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
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Open live guestbook
            </a>
            <a
              href={site.repository}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-input bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Browse repository
            </a>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:items-start lg:gap-12">
          <section id="demo" aria-labelledby="demo-heading" className="flex min-w-0 flex-col gap-4">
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
                Six core packages wired into this starter repository.
              </p>
            </div>

            <dl className="divide-y divide-border border-y border-border">
              {stack.map((item) => (
                <div
                  key={item.name}
                  className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4"
                >
                  <dt className="flex items-baseline gap-2 sm:block">
                    <span className="font-mono text-xs tracking-wide text-primary uppercase">
                      {item.role}
                    </span>
                  </dt>
                  <dd className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>

            <details className="rounded-lg border border-border bg-card p-4 text-sm">
              <summary className="font-medium text-foreground">Local configuration files</summary>
              <ul className="mt-3 flex flex-col gap-2 text-muted-foreground">
                <li>
                  <code className="font-mono text-xs text-foreground">.env.local</code> holds the
                  public Firebase Auth keys and SpacetimeDB connection URI.
                </li>
                <li>
                  <code className="font-mono text-xs text-foreground">
                    spacetimedb/src/auth-config.ts
                  </code>{" "}
                  sets{" "}
                  <code className="font-mono text-xs text-foreground">FIREBASE_PROJECT_ID</code> for
                  token verification.
                </li>
              </ul>
            </details>
          </aside>
        </div>
      </main>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-muted-foreground sm:px-6">
          <p>Apache-2.0 License</p>
          <a
            href={site.repository}
            className="inline-flex min-h-11 items-center font-medium text-foreground underline underline-offset-4 hover:text-primary sm:min-h-9"
          >
            itsyasirkhandev/vinext-cloudflare-spacetimedb-starter
          </a>
        </div>
      </footer>
    </div>
  );
}
