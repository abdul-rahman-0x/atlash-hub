<div align="center">
  <img src="public/icon.svg" alt="Atlash Hub Logo" width="80" height="80" />

  <h1>ATLASH HUB</h1>

  <p><strong>A trusted directory to launch and discover developer tools—every listing is reviewed before going live, helping makers get discovered by real people and grow their products.</strong></p>
  
  <p>
    <a href="https://atlash-hub.vercel.app"><strong>Explore Live Platform →</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16_App_Router-%23000000?style=flat&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React-19-%2361DAFB?style=flat&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-Strict-%233178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-%2306B6D4?style=flat&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Better_Auth-OAuth_%2B_Magic_Link-%23000000?style=flat" alt="Better Auth" />
    <img src="https://img.shields.io/badge/Drizzle_ORM-Neon_Postgres-%23C5F74F?style=flat&logo=drizzle&logoColor=black" alt="Drizzle ORM" />
    <img src="https://img.shields.io/badge/Vitest-61_Passing-%236E9F18?style=flat&logo=vitest&logoColor=white" alt="Vitest 61 Passing" />
    <a href="https://github.com/abdul-rahman-0x/atlash-hub/actions/workflows/ci.yml"><img src="https://github.com/abdul-rahman-0x/atlash-hub/actions/workflows/ci.yml/badge.svg" alt="CI Status" /></a>
  </p>
</div>

---

## Table of Contents

- [Why Atlash Hub](#why-atlash-hub)
- [How the Platform Works](#how-the-platform-works)
  - [Creator Dashboard & Submission Lifecycle](#1-creator-dashboard--submission-lifecycle)
  - [Curated Discovery & Upvoting](#2-curated-discovery--upvoting)
  - [Human Moderation & Listing Immutability](#3-human-moderation--listing-immutability)
- [Verification & Creator Lifecycle](#verification--creator-lifecycle)
- [Architecture & Security](#architecture--security) 
- [Testing & CI Pipeline](#testing--ci-pipeline) 
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#1-prerequisites)
  - [Clone & Install](#2-clone--install)
  - [Configure Environment Variables](#3-configure-environment-variables)
  - [Initialize the Database](#4-initialize-the-database)
  - [Run Locally](#5-run-locally)
- [Roadmap](#roadmap)
- [License](#license)
- [Author](#author)

---

## Why Atlash Hub

Most software directories are either one-way link dumps full of dead URLs or "submit and forget" forms that never tell makers what happened to their launch.

**Atlash Hub** is built as a **two-sided verification directory**:
- **On the public side**, visitors and engineering teams browse vetted developer tools with shareable search, real community upvotes, and dynamic SEO cards.
- **On the maker side**, creators get a dedicated **Creator Dashboard** to manage submissions, read exact moderator feedback if something needs fixing, resubmit in one flow, and measure real outbound traffic sent to their site.

Every listing passes through human review before going live—and once verified, it is locked against post-approval edits so a trusted tool can never be quietly swapped into spam or phishing links later.

---

## How the Platform Works

### 1. Creator Dashboard & Submission Lifecycle
Builders sign in with **Google, GitHub, or Magic Link** and submit up to 3 tools per 24 hours on `/submit`. From `/dashboard`, they manage the full lifecycle of their products:
* **Live Traction Metrics**: Track real community upvotes and abuse-filtered outbound clicks (`visitCount`) per product.
* **Status Tabs & Actionable Feedback**: Filter by `All`, `Live`, `Pending Review`, `Declined`, or `Upvoted Tools`. Declined listings display the moderator's exact reason inline.
* **Edit or Fix & Resubmit**: Update pending drafts freely, or revise a declined tool and push it straight back into the review queue while keeping its original slug.
* **Shareable Verified Badges**: Copy direct listing URLs or 1-click Markdown badges for GitHub READMEs once a tool is live.

### 2. Curated Discovery & Upvoting
* **Fast Directory (`/explore`)**: Keyset cursor pagination (`Trending` and `Recents`) with URL-synced search queries (`?q=...&sort=...`) so filtered views are always shareable.
* **Single-Vote Integrity**: Authenticated users can upvote approved tools once, backed by database-level uniqueness constraints and optimistic UI updates.
* **SEO & Social Previews (`/products/[slug]`)**: Dynamic `/sitemap.xml`, `/robots.txt`, true HTTP `404` responses for missing or unapproved pages, and dynamically generated OpenGraph cards.

### 3. Human Moderation & Listing Immutability
* **Protected Review Queue (`/admin`)**: Moderators review pending tools, approve listings, or decline/remove them with preset or custom feedback reasons.
* **Locked Verified Listings**: Once approved, a product's details are locked in both the UI and PostgreSQL (`pending`-only edits).
* **Non-Blocking Notifications**: Approval, decline, and removal emails are sent asynchronously via **Resend** inside Next.js `after()` so UI responses stay instant.

---

## Verification & Creator Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Creator as Creator
    participant App as Next.js Server Actions
    participant DB as Neon PostgreSQL
    participant Email as Resend (after)
    actor Admin as Moderator

    Creator->>App: Submit tool (/submit, max 3 / 24h)
    App->>DB: Insert product (status: "pending")
    App->>Email: Notify admins asynchronously
    Admin->>App: Review on /admin (Approve or Decline with reason)
    App->>DB: Atomic conditional update (prevents race conditions)
    App->>App: Purge caches (/, /explore, /products/[slug], /admin)
    App->>Email: Send creator status & feedback email

    alt Tool Approved (Live)
        Creator->>App: Track upvotes & outbound clicks on /dashboard
        Note over Creator,DB: Approved listings are locked against post-approval edits
    else Tool Declined (Rejected)
        Creator->>App: Read feedback & click "Fix & Resubmit"
        App->>DB: Transition rejected -> pending (clear old feedback)
        App->>Email: Alert admins of resubmission
    end
```

---

## Architecture & Security

Atlash Hub runs on **Next.js 16 (App Router + Cache Components)** with **Neon Serverless PostgreSQL** and **Drizzle ORM**. Key engineering safeguards are enforced at the server and SQL layers:

* **Data Model & Indexing**: Uses Better Auth identity tables (`user`, `session`, `account`, `verification`) alongside `products` and `product_votes`, backed by composite B-Tree indexes for keyset pagination and unique `(product_id, user_id)` vote enforcement with cascade deletes.
* **IDOR & Ownership Enforcement**: Creator edits, resubmissions, and withdrawals enforce ownership and expected status directly inside SQL `WHERE` clauses—never trusting client-submitted state.
* **Dual-Layer Admin RBAC**: Admin routes and Server Actions validate the Better Auth session and re-verify the user directly against PostgreSQL outside `try/catch` (preserving Next.js redirects and blocking stale session cookies).
* **Race-Safe Mutations & Rollbacks**: Moderation transitions use conditional `WHERE ... RETURNING` updates to stop duplicate emails on concurrent clicks. Upvotes combine `onConflictDoNothing()`, an `approved`-only `UPDATE ... RETURNING`, and automatic vote cleanup if an increment fails or a tool is unapproved mid-request.
* **Abuse-Resistant Outbound Tracking (`POST /api/products/track-visit`)**: Uses `navigator.sendBeacon` + `sessionStorage` tab deduplication, same-origin `Origin`/`Referer` enforcement, bot User-Agent filtering, per-IP burst limits, and a 10-minute `HttpOnly` cookie cooldown while keeping editorial `updatedAt` timestamps intact for sitemaps.
* **Unified Validation & Link Safety**: Shared Zod schemas (`lib/products/product-validations.ts`) and URL sanitizers (`lib/security/url.ts`) block open redirects (`//`, `/\`) and unsafe schemes (`javascript:`, `data:`) across auth callbacks, rendered links, and HTML-escaped emails.

---

## Testing & CI Pipeline

* **61 Automated Tests Across 6 Vitest Suites (`tests/`)**:
  * `tests/security/url-safety.test.ts` — Open-redirect guards, `http/https` checks, and URL normalization.
  * `tests/validation/product-schemas.test.ts` — Field bounds, comma-only tags, unsafe URL rejection, moderation reason limits, and `slugify` fallbacks.
  * `tests/actions/admin-moderation.test.ts` — Admin RBAC barriers, 0-row concurrency guards, `approvedAt` cleanup, and `after()` email dispatch.
  * `tests/actions/creator-actions.test.ts` — IDOR ownership checks, approved-listing immutability, mass-assignment protection, and compiled Drizzle SQL AST assertions (`PgDialect.sqlToQuery`).
  * `tests/actions/product-actions.test.ts` — 24-hour submission rate limits, slug collisions, unapproved upvote blocking, duplicate-vote guards, and compensating rollbacks.
  * `tests/api/track-visit.test.ts` — Cross-origin `403` enforcement, bot filtering, cookie cooldowns, IP burst limits, and `updatedAt` preservation.
  *(Unit suites verify control flow, Zod validation, and compiled Drizzle SQL `WHERE` predicates with mocked DB, session, and Resend transports.)*
* **GitHub Actions CI (`.github/workflows/ci.yml`)**: Automatically runs `pnpm tsc --noEmit`, `pnpm lint`, `pnpm test`, and `pnpm build` on every push to `main` and every pull request.

```bash
pnpm test          # Run all 61 tests once
pnpm test:watch    # Run Vitest in watch mode
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Cache Components, Server Actions), React 19 |
| **Language** | TypeScript (Strict Mode) |
| **Database & ORM** | Neon Serverless PostgreSQL (`neon-http`) + Drizzle ORM |
| **Authentication** | Better Auth (Google OAuth, GitHub OAuth, Magic Link) |
| **Validation & Email** | Zod + Resend (`after()` non-blocking delivery) |
| **Styling & UI** | Tailwind CSS v4, Radix UI / shadcn Primitives, Lucide Icons, Sonner |
| **Testing & CI** | Vitest + GitHub Actions |
| **Deployment** | Vercel |

---

## Project Structure

```text
atlash-hub/
├── .github/workflows/ci.yml         # CI: typecheck, lint, Vitest, and production build
├── app/
│   ├── (home)/                      # Landing page (Hero, Featured, Recent, CTA)
│   ├── admin/                       # Protected moderation queue & review history
│   ├── api/
│   │   ├── auth/[...all]/           # Better Auth HTTP handler
│   │   └── products/track-visit/    # Outbound visit tracking API
│   ├── confirmed/                   # Magic-link confirmation & safe redirect
│   ├── dashboard/                   # Creator Dashboard + streaming loading skeleton
│   ├── explore/                     # Cursor-paginated, URL-synced directory
│   ├── products/[slug]/             # Tool detail page (404 guard + dynamic OG image)
│   ├── sign-in/                     # OAuth & Magic Link sign-in
│   ├── submit/                      # Authenticated product submission form
│   ├── guidelines/, privacy/, support/, terms/
│   ├── robots.ts                    # Crawler rules
│   └── sitemap.ts                   # Dynamic XML sitemap for approved tools
├── components/
│   ├── admin/                       # Review queue cards & moderation reason dialog
│   ├── common/                      # Header, UserMenu, Footer, VerifiedBadge, EmptyState
│   ├── dashboard/                   # Creator stats, tabs, cards & edit/resubmit modal
│   ├── forms/                       # Submission form controls
│   ├── landing-page/                # Home page sections
│   ├── products/                    # Cards, Explorer, VotingButtons, VisitWebsiteButton
│   └── ui/                          # Design system primitives
├── db/                              # Drizzle client, schema, auth-schema & seeds
├── drizzle/                         # Generated SQL migrations
├── lib/
│   ├── admin/                       # Admin config, verifyAdmin & moderation actions
│   ├── creator/                     # Creator queries & lifecycle actions
│   ├── email/                       # Resend templates (creator & admin notifications)
│   ├── products/                    # Public queries, submit/upvote actions & Zod schemas
│   ├── security/                    # URL & open-redirect safety helpers
│   ├── auth.ts, auth-client.ts, auth-session.ts, utils.ts
├── tests/
│   ├── actions/                     # Server Action unit & SQL AST suites
│   ├── api/                         # Route handler tests
│   ├── security/                    # URL & redirect safety tests
│   └── validation/                  # Zod schema & helper tests
└── types/                           # Shared domain types & validation limits
```

---

## Getting Started

### 1. Prerequisites

* **Node.js** `22.0.0` or higher
* **pnpm** (`npm install -g pnpm`)
* A **[Neon PostgreSQL](https://neon.tech)** database instance

### 2. Clone & Install

```bash
git clone https://github.com/abdul-rahman-0x/atlash-hub.git
cd atlash-hub
pnpm install
```

### 3. Configure Environment Variables

Copy the example file and fill in your credentials (see `.env.example` for all required and optional keys):

```bash
cp .env.example .env.local
```

### 4. Initialize the Database

```bash
# Push schema & indexes to Neon PostgreSQL
pnpm db:push

# (Optional) Seed sample products
pnpm db:seed
```

### 5. Run Locally

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Roadmap

- [x] Creator Dashboard (`/dashboard`) with submission lifecycle, moderator feedback, and outbound click analytics.
- [x] Dynamic SEO (`/sitemap.xml`, `/robots.txt`, HTTP `404` guards, and per-product `opengraph-image.tsx`).
- [x] Automated Vitest security/validation test suites (61 tests) and GitHub Actions CI.
- [ ] RSS feeds (`/feed.xml`) for newly approved tools by tag/category.
- [ ] Public read-only developer API (`GET /api/v1/products`) with cursor pagination and rate limiting.
- [ ] Live PostgreSQL container integration tests in CI.

---

## License

Distributed under the [MIT License](LICENSE).

---

## Author

Built by **[Abdul Rahman](https://github.com/abdul-rahman-0x)**
