# 10 — Phased Development Roadmap: FranchiseDunia

**Document Status:** Phase 0 Draft  
**Last Updated:** 2026-12-05  
**Scope:** Controlled phased implementation plan from Phase 0 approval through MVP launch, post-MVP ecosystem expansion, security hardening, and production deployment.

---

## 1. Roadmap Strategy

Per confirmed requirements, FranchiseDunia will be built as a **complete ecosystem released in controlled phases**, prioritizing a **functional, secure, high-trust MVP** before advanced growth features.

```mermaid
flowchart LR
    P0["Phase 0\nDiscovery & Blueprint\n(Current)"] --> P1["Phase 1\nFoundation & Auth"]
    P1 --> P2["Phase 2\nCore Marketplace & Public UX"]
    P2 --> P3["Phase 3\nNetworking, Events & Verification"]
    P3 --> P4["Phase 4\nSubscriptions, Security Audit & MVP Launch"]
    P4 --> P5["Phase 5\nPost-MVP Growth & Ecosystem Expansion"]
```

---

## 2. Detailed Phase Breakdown

### Phase 1 — Repository Setup, Core Infrastructure & Auth Foundation

- **Objective:** Establish the production-grade monorepo skeleton, CI/CD, MongoDB connection, Express.js API foundation, Next.js design system shell, and complete authentication/onboarding flow.
- **Features:**
  - Git/GitHub repo initialization, branch protection, CI checks (`lint`, `typecheck`, `test`).
  - Express.js TypeScript server (`/api/v1/health`, `env.ts`, `helmet`, `cors`, `pino`, centralized `errorHandler`, `mongoose` setup).
  - Next.js + Tailwind CSS design system tokens (colors, fonts, `Navbar`, `Footer`, `StatusPill`, `EmptyState`).
  - Module B (Register w/ Terms version & timestamp, Email Verification, Login, Rotating Refresh Cookies, Cookie-based Logout even on expired access JWT, Forgot/Reset Password, Multi-role Onboarding preserving `registered_user`) + Module C baseline (Single-owner Personal & Organization profiles) + S3/R2 presigned upload service (`public_media`, `verification_doc`, `confidential_doc`).
- **Dependencies:** Phase 0 sign-off, resolution of critical Open Decisions (`OD-01`, `OD-03`, `OD-07`, `OD-09` in Doc 11), cloud MongoDB/storage/email dev credentials.
- **Deliverables:** Running local/staging `apps/web` + `apps/api`, Mongoose schemas for `users`, `refresh_tokens`, `profiles`, `organizations`, Auth UI screens, seed script for `opportunity_categories` and initial admin account.
- **Acceptance Criteria:**
  - User can register, verify email, log in, refresh session silently, complete multi-role onboarding, and create an Organization profile.
  - Unauthenticated requests to `/api/v1/profiles/me` return `401`.
  - Self-assigning `admin` role via API is rejected (`403`).
- **Testing Requirements:** Unit tests for password hashing, JWT/refresh token rotation & reuse revocation, Zod schemas; integration tests (`supertest` + MongoDB memory/test DB) for all `/auth/*` and `/organizations/*` endpoints.
- **Risks:** Refresh cookie `SameSite`/cross-domain configuration friction between Next.js and Express origins (mitigate by aligning subdomains like `app.` & `api.` or reverse proxy routing early).

---

### Phase 2 — Public Landing Page, 3D Hero & Multi-Category Marketplace (MVP Core Discovery)

- **Objective:** Deliver public browsing, search/filtering, and listing creation across the 5 opportunity types (`franchise`, `business_for_sale`, `joint_venture`, `strategic_partnership`, `investment`) plus the flagship landing page.
- **Features:**
  - Module A: Landing page (`/`), floating glass navbar, lazy-loaded 3D Earth hero (`three` + `@react-three/fiber` + mobile static fallback + reduced-motion support), 6-category dock, admin-curated `editorialFeatured` rail, how-it-works, why-choose-us, legal disclaimer pages.
  - Modules D–H: Multi-step listing creation wizard (`/dashboard/listings/new`) with exact integer minor-unit (`*Minor`) + ISO 4217 currency fields, confidential mode toggle for businesses-for-sale, `investment` listings gated behind disabled-by-default `investment_jurisdictions`, public detail pages (`/opportunities/[slug]`), and 4-item franchise comparison (`/compare`).
  - Module J & K: Currency-safe search & facet filter engine (`/opportunities`), URL-synced state, and Saved Opportunities (`/dashboard/saved`).
- **Dependencies:** Phase 1 complete, approved 3D poster & skyline assets, finalized category taxonomy, Express static-before-dynamic route ordering verified.
- **Deliverables:** `opportunities`, `opportunity_categories`, `investment_jurisdictions`, `saved_opportunities` models & APIs, public SSR marketplace pages, Lighthouse performance report on landing page.
- **Acceptance Criteria:**
  - Public guests can browse, search, filter, and compare listings without logging in.
  - Confidential `business_for_sale` listings hide exact legal name/address/private `confidentialDocs` keys in public API payloads.
  - `investment` listing creation/publishing is rejected (`403`) in any country where `investment_jurisdictions.isPublishingEnabled !== true`.
  - Financial range filtering requires an explicit `currency` parameter (`400` otherwise).
  - Landing page meets LCP `< 2.5s` (mobile) and renders cleanly with WebGL disabled or `prefers-reduced-motion: reduce`.
- **Testing Requirements:** API integration tests for search filters, pagination, `financialMinMinor <= financialMaxMinor` validation, currency-scoped filtering, jurisdiction allowlist enforcement, confidentiality field projection; Playwright E2E tests for Guest Discovery (Journey 1) and Listing Creation (Journeys 3 & 4).
- **Risks:** Three.js bundle bloat degrading mobile performance (mitigate via viewport check + `next/dynamic({ ssr: false })`).

---

### Phase 3 — Networking, Events, Business Verification & Admin Governance

- **Objective:** Enable authenticated connections, 1:1 messaging, events/exhibitions, admin verification, reporting, and moderation—completing the interactive ecosystem loop.
- **Features:**
  - Module L: Structured Connection Requests, Accept/Decline workflow, 1:1 Conversations & Messages inbox, block user.
  - Module I: Events & Exhibitions directory (`/events`), timezone-aware detail pages, native **free RSVP** (`free_rsvp`) with atomic-capacity check + **external registration URL** (`external_paid`) support (no native paid ticket checkout or organiser payouts in MVP), `.ics` calendar export, gated `virtualJoinUrl`, consented organiser attendee management (`shareProfileWithOrganiser`).
  - Module M: In-app notifications center + transactional emails.
  - Module O, P, Q: Private `verification_doc` upload & `60s` signed download URLs, Admin Verification Queue, Admin Listing/Event Moderation Queue, Admin `editorialFeatured` curation, Admin `investment_jurisdictions` allowlist management, User Reporting modal, Admin Reports Resolution, and immutable `admin_activity_logs`.
- **Dependencies:** Phase 2 complete, private S3/R2 bucket isolated from public CDN, transactional email templates configured.
- **Deliverables:** Full connection/messaging/event/verification/admin APIs and dashboards, Playwright E2E coverage for Journeys 2, 5, 6, 7.
- **Acceptance Criteria:**
  - Guests clicking Connect or RSVP are prompted to authenticate and redirected back seamlessly.
  - Atomic capacity prevents overbooking (`registeredCount` never exceeds `capacity` under concurrent requests).
  - Only `admin` users can approve `Verified` status; every admin decision and private document access writes an immutable audit log entry.
- **Testing Requirements:** Concurrency test on `POST /events/:id/register`; RBAC negative tests (non-admin calling `/admin/*` returns `403`; non-participant reading conversation returns `403`); E2E flows for Connection → Messaging and Admin Verification.
- **Risks:** Spam/cold outreach abuse in messaging (mitigate with email verification gate, connection acceptance gate, cooldowns, and rate limits).

---

### Phase 4 — Configurable Subscription Billing, Security Hardening & Controlled MVP Launch

- **Objective:** Implement the approved `PaymentProvider` adapter (deferred until `OD-08` & `OD-04` sign-off), enforce subscription quotas, conduct formal security/compliance verification, and deploy the production MVP.
- **Features:**
  - Module N: Public `/pricing` page, `PaymentProvider` hosted Checkout & Billing Portal, signed webhooks (`/api/v1/webhooks/payments/:provider`) with idempotency, partial-unique-index historical `subscriptions`, usage meters, and quota enforcement on active listings & monthly connection requests.
  - Legal & Compliance Pass: Mandatory non-guarantee disclaimers on financial/verification/investment views, cookie consent & privacy pages reviewed by legal counsel, investment jurisdictions remaining disabled unless legal sign-off is recorded.
  - Security & Load Hardening: OWASP verification pass, rate limit tuning, backup/restore drill on MongoDB Atlas, monitoring/alerting setup.
- **Dependencies:** Phase 3 complete, founder sign-off on **OD-04** (pricing/tiers) & **OD-08** (payment provider selection), legal sign-off on terms/disclaimers/jurisdictions (Doc 09 Section 7).
- **Deliverables:** Configurable `PaymentProvider` integration (`subscriptions` w/ history + `payments`), security test report, staging soak sign-off, production MVP launch checklist.
- **Acceptance Criteria:**
  - Upgrading/canceling via the configured `PaymentProvider` preserves historical subscription rows (`replaced`/`canceled`) while enforcing at most one active subscription per user and handling duplicate webhook events idempotently.
  - Paid subscription never bypasses or auto-grants `Verified` status or `editorialFeatured` placement.
  - Zero critical/high vulnerabilities in dependency scan and manual OWASP API access-control review.
- **Testing Requirements:** Webhook signature/idempotency tests, partial unique index concurrency tests, quota boundary tests, full E2E regression across Journeys 1–8, cross-browser & mobile responsive QA, accessibility audit (WCAG 2.1 AA keyboard/contrast check).
- **Risks:** Payment/tax compliance delays in specific regions or delayed `OD-08` sign-off (mitigate by keeping `PaymentProvider` abstracted so Free tier & core marketplace QA can proceed independently while billing provider integration waits on `OD-08`).

---

### Phase 5 — Post-MVP Ecosystem Growth & Advanced Capabilities

- **Objective:** Expand platform depth based on real post-launch usage data without destabilizing MVP reliability.
- **Features (Prioritized Backlog):**
  - Genuine Business Success Stories module (Module A — enabled once real verified stories exist).
  - OAuth/SSO (Google, LinkedIn) & optional TOTP 2FA (Module B).
  - Digital click-wrap NDA & Virtual Data Room (VDR) for Businesses for Sale (Module E).
  - Phase 5 **Paid `Sponsored` Listing Placement** (`paidPromotion.isSponsored`, strictly separate from `editorialFeatured` and `Verified` badge).
  - Native **paid event ticketing, split payouts & QR check-in** (Module I).
  - Saved-search email alerts & personalized opportunity matching (Module J).
  - Multi-user Organization teams & seats, real-time WebSocket chat presence, automated malware scanning for uploads, and multi-language localization.
- **Dependencies:** Phase 4 MVP live in production, telemetry identifying highest-impact user friction.
- **Deliverables:** Incremental feature releases behind feature flags, schema migration notes, updated automated tests.
- **Acceptance Criteria:** Each expansion ships with zero regression to MVP core journeys and updated security/privacy review.
- **Risks:** Scope creep diluting core marketplace liquidity (mitigate with strict metric-driven prioritization).

---

## 3. Current Implementation Status Log

- **Initial Foundation & Full-Stack Implementation (Completed):**
  - Created `frontend/` (Next.js 15 App Router, React, TypeScript, Tailwind CSS, Three.js / React Three Fiber / GSAP) with reference-aligned 3D Earth hero stage (`TubeGeometry` arcs + `HolographicPedestal`), waterfront skyline backdrop, 6-category dock, Executive Project Intro briefing section, live `/explore` filtering, `/compare` native-currency matrix, `/opportunities/[slug]` detail + confidential teaser gating, `/events` discovery + native free RSVP passes, `/login` + `/register`, `/dashboard` member workspace, `/dashboard/listings/new` multi-category publisher, and `/admin` governance & audit console.
  - Created `backend/` (Node.js + Express.js + TypeScript + Mongoose + Zod + Pino + JWT + `cookie-parser`) with 12 Mongoose schemas, idempotent demo seed (`AUTO_SEED_DEMO=true`), standardized API envelopes, `403 JURISDICTION_NOT_ENABLED` enforcement on `investment` opportunities, atomic event capacity registration, connection request -> 1:1 messaging unlock, and admin verification + `AdminActivityLog` persistence.
  - Remaining Phase 4/5 items: configured `PaymentProvider` billing adapter (pending `OD-08`) and direct S3/R2 private document uploads.
  - Created `backend/` (Node.js, Express.js, TypeScript, Mongoose, Zod, Helmet, CORS, Pino) with standardized `{ success, data, meta }` / `{ success, error }` envelopes, `GET /api/v1/health`, graceful degraded MongoDB handling, initial Mongoose model foundations, and passing API health tests.
  - Remaining Phase 1–4 capabilities (production auth/onboarding, live marketplace CRUD, messaging, verification queues, and billing) remain scheduled as specified above.
