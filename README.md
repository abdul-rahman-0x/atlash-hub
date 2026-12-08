
<div align="center">
  <img src="public/icon.svg" alt="Atlash Hub Logo" width="80" height="80" />

  <h1>ATLASH HUB</h1>

  <p><strong>A curated discovery and verification platform for developer tools, libraries, and micro-SaaS products.</strong></p>

  <p>
    <a href="https://atlash-hub.vercel.app"><strong>Explore Live Platform →</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16_App_Router-%23000000?style=flat&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React-19-%2361DAFB?style=flat&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-Strict-%233178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-%2306B6D4?style=flat&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Better_Auth-OAuth_%2B_Magic_Link-%23000000?style=flat" alt="Better Auth" />
    <img src="https://img.shields.io/badge/Drizzle_ORM-Type--Safe-%23C5F74F?style=flat&logo=drizzle&logoColor=black" alt="Drizzle ORM" />
    <img src="https://img.shields.io/badge/Neon-Serverless_Postgres-%2300E699?style=flat&logo=postgresql&logoColor=black" alt="Neon Postgres" />
    <img src="https://img.shields.io/badge/Vitest-61_Passing-%236E9F18?style=flat&logo=vitest&logoColor=white" alt="Vitest" />
  </p>
</div>

---

## Table of Contents

- [Overview](#overview)
  - [Target Audience](#target-audience)
  - [Core User Flow](#core-user-flow)
- [Core Platform Capabilities](#core-platform-capabilities)
- [Product Moderation & Creator Lifecycle](#product-moderation--creator-lifecycle)
- [Database Architecture & Entity Graph](#database-architecture--entity-graph)
- [Security & Performance Design](#security--performance-design)
- [Testing & CI Pipeline](#testing--ci-pipeline)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#1-prerequisites)
  - [Installation](#2-repository-setup)
  - [Environment Configuration](#3-environment-configuration)
  - [Database Initialization](#4-database-initialization)
  - [Development Server](#5-launch-development-server)
- [Roadmap](#roadmap)
- [License](#license)
- [Author](#author)

---

## Overview

Finding reliable developer software is frustrating. Great open-source utilities and indie tools frequently get lost in social feeds, unindexed forums, or uncurated link lists stuffed with marketing noise.

**Atlash Hub** provides a structured, community-indexed alternative. It operates as a two-sided verified directory where creators launch tools, track traction, and respond to moderator feedback in a dedicated **Creator Dashboard**, while visitors discover vetted software protected by a server-enforced moderation pipeline.

### Target Audience

* **Developers & Indie Builders**: Showcase tools with live links, tags, and verified badges, and track real community upvotes and outbound site visits on `/dashboard`.
* **Engineering Teams**: Discover vetted tools, search and sort with shareable URLs, and inspect community adoption without promotional bloat.
* **Moderators & Curators**: Review submissions in a protected `/admin` queue with preset feedback reasons, atomic transitions, and non-blocking creator email notifications.

### Core User Flow

1. **Search, Filter & Sort (`/explore`)**: Browse approved tools with keyset cursor pagination (`Trending` / `Recents`), URL-synced search params (`?q=...&sort=...`), and inline error recovery.
2. **Submit Projects (`/submit`)**: Authenticate via Google, GitHub, or Resend Magic Link (with open-redirect-safe `callbackUrl` returns) to submit a tool under a rolling 24-hour rate limit (3/day).
3. **Community Upvoting**: Support live tools with single-vote composite constraints (`product_votes_unique_idx`) and optimistic React 19 UI updates.
4. **Moderator Verification (`/admin`)**: Administrators approve, decline (with persisted `moderationReason`), or delete listings using atomic SQL Compare-And-Swap (`CAS`) transitions and non-blocking Resend notifications via Next.js `after()`.
5. **Creator Workspace (`/dashboard`)**: Makers track tool status (`Live`, `Pending Review`, `Declined`), view `visitCount` and `voteCount`, copy shareable links or GitHub README badges, edit pending drafts, or **Fix & Resubmit** declined listings.

---

## Core Platform Capabilities

* **Next.js 16 Cache Components & 0-CLS Streaming**: Public pages and `/dashboard` use Partial Prerendering, streaming `<Suspense>` skeletons, and React `cache()` per-request deduplication.
* **Immutable Verified Listings**: Once a tool is `approved`, editing is locked in both the UI and PostgreSQL (`WHERE status = 'pending'`), preventing post-approval spam, phishing, or NSFW content injection.
* **Creator Dashboard (`/dashboard`)**: Status filter tabs (`All`, `Live`, `Pending Review`, `Declined`, `Upvoted Tools`), inline moderator feedback callouts, locked canonical slugs, and 1-click GitHub README Markdown badges.
* **Abuse-Resistant Outbound Analytics (`POST /api/products/track-visit`)**: Non-blocking `navigator.sendBeacon` click tracking with `sessionStorage` tab deduplication, same-origin enforcement, bot `User-Agent` filtering, per-IP burst limits, and a 10-minute `HttpOnly` cookie cooldown—preserving `products.updatedAt` for accurate sitemaps.
* **Dynamic SEO & Social Cards**: Dynamic `/sitemap.xml`, `/robots.txt`, true HTTP `404` (`notFound()`) on missing/unapproved `/products/[slug]` pages, and dynamic per-product `opengraph-image.tsx` cards.
* **Asynchronous Email Lifecycle (`Resend` + `after()`)**: Sends Magic Links, admin submission/resubmission alerts, and creator approval/decline/removal emails with HTML escaping, CRLF subject sanitization, and `Idempotency-Key` headers.

---

## Product Moderation & Creator Lifecycle

Every submission follows a deterministic pipeline from creation through moderation, creator feedback, and cache invalidation:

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
    App->>Email: Alert admins asynchronously
    Admin->>App: Review on /admin (Approve / Decline with reason)
    App->>DB: Atomic CAS update (WHERE status != target)
    App->>App: revalidatePath(/, /explore, /products/[slug], /admin)
    App->>Email: Send creator status & moderationReason email

    alt Tool Approved (Live)
        Creator->>App: Track votes & outbound visits on /dashboard
        Note over Creator,DB: Verified live listings are immutable against edits
    else Tool Declined (Rejected)
        Creator->>App: Read feedback & click "Fix & Resubmit"
        App->>DB: Atomic CAS (rejected -> pending, clear moderationReason)
        App->>Email: Notify admins of resubmission
    end
```

---

## Database Architecture & Entity Graph

The relational schema is built with **Drizzle ORM** on **Neon Serverless PostgreSQL (`neon-http`)**, using composite B-Tree indexes for keyset pagination and user lookups:

```text
db/
├── index.ts            # Neon HTTP Drizzle client
├── schema.ts           # products & product_votes tables + composite indexes
├── auth-schema.ts      # Better Auth identity tables (user, session, account, verification)
└── seeds.ts            # Local development fixtures
```

### Relational Entity Graph

* **`user` / `session` / `account` / `verification`**: Better Auth identity tables for Google OAuth, GitHub OAuth, and Magic Link sessions.
* **`products`**: Core tool metadata (`name`, unique `slug`, `tagline`, `description`, `websiteUrl`, `tags`), moderation state (`status`: `pending | approved | rejected`, `moderationReason`, `approvedAt`), traction metrics (`voteCount`, `visitCount`), timestamps (`createAt`, `updatedAt`), and composite indexes (`products_status_create_at_id_idx`, `products_user_id_create_at_idx`).
* **`product_votes`**: Upvote records referencing `products.id` (`onDelete: "cascade"`) with a unique composite index (`product_votes_unique_idx` on `product_id, user_id`) and `product_votes_user_id_idx` for fast `/dashboard?tab=upvoted` queries.

---

## Security & Performance Design

1. **IDOR & Ownership Enforcement**: Every creator mutation (`updateCreatorProductAction`, `resubmitProductAction`, `withdrawProductAction`) enforces `and(eq(products.id, id), eq(products.userId, session.user.id), ...)` in SQL.
2. **Dual-Layer Admin RBAC**: `verifyAdmin()` and admin Server Actions verify the Better Auth session **and** re-query the `user` row directly in PostgreSQL outside `try/catch` (preserving `NEXT_REDIRECT` and preventing stale session caches).
3. **Atomic CAS & Compensating Rollbacks**: Moderation and creator state transitions use conditional `WHERE` updates with `.returning()` to prevent double-emails or concurrent overwrites. Upvotes on `neon-http` combine `onConflictDoNothing().returning()`, an `approved`-only `UPDATE ... RETURNING`, and compensating `product_votes` rollback if the increment fails.
4. **Open-Redirect & XSS Hardening**: Centralized `getSafeCallbackUrl`, `isSafeHttpUrl`, and `sanitizeUrl` in `lib/security/url.ts` block `//`, `/\`, `javascript:`, and `data:` schemes across auth redirects, rendered links, and email templates.
5. **Unified Zod Validation**: `lib/products/product-validations.ts` shares strict bounds, whitespace trimming, comma-tag normalization/deduplication, and moderation reason validation (`3–300` chars) across all actions.

---

## Testing & CI Pipeline

* **61 Automated Tests Across 6 Vitest Suites** (`tests/`):
  * `tests/security/url-safety.test.ts` — Open-redirect protection, `http/https` validation, and URL sanitization.
  * `tests/validation/product-schemas.test.ts` — Submission/edit bounds, comma-only tags, unsafe URLs, moderation reasons, and `slugify` fallbacks.
  * `tests/actions/admin-moderation.test.ts` — Admin RBAC barriers, 0-row CAS conflict protection, `approvedAt` cleanup, and `after()` email dispatch.
  * `tests/actions/creator-actions.test.ts` — IDOR ownership checks, immutable `approved` listings, mass-assignment prevention, and compiled Drizzle SQL AST assertions (`PgDialect.sqlToQuery`).
  * `tests/actions/product-actions.test.ts` — 24h submission rate limits, slug collisions, unapproved upvote blocks, duplicate-vote guards, and compensating rollbacks.
  * `tests/api/track-visit.test.ts` — Cross-origin `403` checks, bot UA filtering, cookie cooldown deduplication, IP burst limits, and `updatedAt` preservation.
  *(Note: Suites verify business logic, Zod schemas, and real Drizzle SQL AST predicates with mocked DB/auth/Resend transports.)*
* **GitHub Actions CI (`.github/workflows/ci.yml`)**: Runs `pnpm tsc --noEmit`, `pnpm lint`, `pnpm test`, and `pnpm build` on every push to `main` and every pull request.

```bash
pnpm test          # Run all 61 tests once
pnpm test:watch    # Run Vitest in watch mode
```

---

## Tech Stack

* **Framework**: Next.js 16 (App Router, Cache Components, Server Actions, React 19)
* **Language**: TypeScript (Strict Mode)
* **Authentication**: Better Auth (Google OAuth, GitHub OAuth, Magic Link)
* **Database & ORM**: Neon Serverless PostgreSQL (`neon-http`) + Drizzle ORM
* **Validation & Email**: Zod + Resend (`after()` non-blocking dispatch)
* **Styling**: Tailwind CSS v4, Radix UI / shadcn Primitives, Lucide Icons, Sonner
* **Testing & CI**: Vitest + GitHub Actions
* **Deployment**: Vercel

---

## Project Structure

```text
atlash-hub/
├── .github/workflows/ci.yml     # CI pipeline (tsc, lint, vitest, build)
├── app/
│   ├── (home)/                  # Landing page (Hero, Featured, Recent, Submit CTA)
│   ├── admin/                   # Protected moderation queue & review history
│   ├── api/
│   │   ├── auth/[...all]/       # Better Auth route handler
│   │   └── products/track-visit/# Non-blocking outbound visit tracking API
│   ├── confirmed/               # Magic-link verification & safe redirect page
│   ├── dashboard/               # Creator Dashboard + 0-CLS loading skeleton
│   ├── explore/                 # Cursor-paginated & URL-synced directory
│   ├── products/[slug]/         # Tool detail page (HTTP 404 guard + dynamic OG image)
│   ├── sign-in/                 # OAuth & Magic Link sign-in with safe callbackUrl
│   ├── submit/                  # Authenticated tool submission flow
│   ├── robots.ts                # Crawler rules & sitemap reference
│   └── sitemap.ts               # Dynamic XML sitemap for approved tools
├── components/
│   ├── admin/                   # Moderation queue cards & reason dialog
│   ├── common/                  # Header, UserMenu, Footer, VerifiedBadge, EmptyState
│   ├── dashboard/               # Stats cards, tabs, creator cards & edit/resubmit dialog
│   ├── forms/                   # Submission form controls
│   ├── landing-page/            # Home sections
│   ├── products/                # ProductCard, ProductExplorer, VotingButtons, VisitWebsiteButton
│   └── ui/                      # Design system primitives
├── db/                          # Drizzle client, schema, auth-schema & seeds
├── lib/
│   ├── admin/                   # Admin config, verifyAdmin & moderation actions
│   ├── creator/                 # Creator dashboard queries & lifecycle actions
│   ├── email/                   # Resend creator & admin notification templates
│   ├── products/                # Public queries, explore/submit/upvote actions & Zod schemas
│   ├── security/                # Shared URL & open-redirect safety helpers
│   ├── auth.ts                  # Better Auth server config
│   ├── auth-client.ts           # Better Auth React client
│   └── auth-session.ts          # Cached session helper
├── tests/                       # 6 Vitest unit & security test suites
└── types/                       # Shared domain types & validation limits
```

---

## Getting Started

### 1. Prerequisites

Ensure the following tools are installed:
* Node.js `22.0.0` or higher
* [pnpm](https://pnpm.io/) (`npm install -g pnpm`)
* A [Neon PostgreSQL](https://neon.tech) database instance

### 2. Repository Setup

```bash
git clone https://github.com/abdul-rahman-0x/atlash-hub.git
cd atlash-hub
pnpm install
```

### 3. Environment Configuration

Create a local environment file:

```bash
cp .env.example .env.local
```

Configure your service credentials in `.env.local` (see `.env.example` for all required and optional variables).

### 4. Database Initialization

```bash
# Push schemas & indexes to Neon PostgreSQL
pnpm db:push

# (Optional) Seed initial products
pnpm db:seed
```

### 5. Launch Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

---

## Roadmap

- [x] Creator Dashboard (`/dashboard`) with submission lifecycle, moderator feedback, and outbound `visitCount` traction metrics.
- [x] Dynamic SEO (`/sitemap.xml`, `/robots.txt`, HTTP 404 guards, and dynamic `opengraph-image.tsx` cards).
- [x] Automated Vitest security/validation test suites and GitHub Actions CI pipeline.
- [ ] RSS feeds (`/feed.xml`) for newly approved tools by tag/category.
- [ ] Public read-only developer API (`GET /api/v1/products`) with cursor pagination and rate limiting.
- [ ] Live PostgreSQL container integration tests in CI.

---

## License

Distributed under the [MIT License](LICENSE).

---

## Author

Crafted by **[Abdul Rahman](https://github.com/abdul-rahman-0x)**

