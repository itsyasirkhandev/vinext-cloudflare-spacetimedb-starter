# Design Direction

> Reading this as: developer starter landing page and live realtime guestbook for TypeScript/Cloudflare engineers, in a warm technical-ledger style.

Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

## Dials

- **ENERGY 1 (Calm):** Utilitarian developer starter focused on code clarity and the working guestbook rather than marketing spectacle.
- **RHYTHM 2 (Balanced):** Asymmetric two-column main section (`1.25fr` live guestbook / `0.85fr` stack ledger) below a left-aligned hero, breaking uniform card-grid monotony.
- **MOTION 1 (Minimal):** Color and border hover/focus transitions only (`transition-colors`), with `prefers-reduced-motion: reduce` respected globally.

## Rationale (R-31)

- **Palette (`#faf9f6` / `#b84a07` light, `#111214` / `#f47b2b` dark):** Warm stone and burnt orange give technical documentation warmth while keeping all resting, hover, and status text/surface pairs above `4.5:1` WCAG AA contrast (`>= 4.66:1`, darkening primary hover in light mode via `--primary-hover: #9e3e06`) without AI-default purple or blue-cyan gradients. Cards use `border-border` plus subtle light-mode elevation so surfaces separate cleanly from `#faf9f6`.
- **Typography (`Bricolage Grotesque` + `Inter` + `IBM Plex Mono`):** `Bricolage Grotesque` gives headings distinct software-tool character; `Inter` keeps dense descriptions and form controls legible; `IBM Plex Mono` differentiates file paths, timestamps, and stack role labels.
- **Layout (`Hero + Asymmetric Split + <dl> Ledger`):** Leads immediately with the interactive SpacetimeDB guestbook alongside a compact definition-list stack ledger and native `<details>` config notes instead of a 3-column feature-card grid.
- **Icons (`lucide-react`):** Used strictly for functional UI controls (theme toggle, sign-in/out, file attachment, send, delete, error alerts), never as decorative feature-card icons.
- **Brand Mark:** Header mark reuses the geometric `V` chevron from `app/icon.svg` on the primary accent surface so the favicon and header wordmark share one visual motif.
