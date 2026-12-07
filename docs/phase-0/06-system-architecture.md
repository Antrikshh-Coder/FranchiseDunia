# 06 — System Architecture: FranchiseDunia

**Document Status:** Phase 0 Draft  
**Last Updated:** 2026-12-05  
**Scope:** End-to-end technical architecture strictly adhering to the mandatory core stack (**Next.js, React, TypeScript, Tailwind CSS, Node.js, Express.js, MongoDB, Git/GitHub**), supporting library recommendations, security/deployment topology, and repository folder structure.

---

## 1. Mandatory Core Stack & Supporting Library Recommendations

### 1.1 Mandatory Core Technologies (Locked)
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express.js (written in TypeScript for shared contract safety, compiled to Node.js JS)
- **Database:** MongoDB (MongoDB Atlas or managed replica set)
- **Version Control:** Git + GitHub

### 1.2 Recommended Supporting Libraries (Justified Additions)

| Layer | Library | Why It Provides Clear Value |
| :--- | :--- | :--- |
| **Backend ODM** | `mongoose` | Enforces schema validation, hooks, clean TypeScript model definitions, and index declarations on top of MongoDB without replacing MongoDB. |
| **Validation** | `zod` (shared schema package or mirrored contracts) | Single declarative schema validation for Express request payloads (`body`, `query`, `params`) and Next.js form validation. |
| **Auth & Hashing** | `argon2` (or `bcryptjs`), `jsonwebtoken` | Industry-standard memory-hard password hashing (`argon2id`) and signed short-lived JWT access tokens + opaque hashed refresh tokens. |
| **HTTP Security** | `helmet`, `cors`, `express-rate-limit`, `cookie-parser` | Hardens Express security headers, strict origin CORS, brute-force/abuse rate limiting, and `HttpOnly` refresh cookie parsing. |
| **Logging** | `pino` + `pino-http` | Fast, structured JSON logging with request correlation IDs and automatic redaction of authorization headers/cookies. |
| **File Uploads / Cloud Storage** | `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` | Direct-to-S3-compatible (AWS S3 / Cloudflare R2) presigned uploads so large PDFs/images never saturate Express memory, separating public vs. private buckets. |
| **Frontend Data & Forms** | `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers` | Clean client caching, optimistic UI for saves/notifications, and accessible multi-step wizard forms. |
| **UI Icons & Primitives** | `lucide-react` | Lightweight tree-shakeable icon set matching the modern glass aesthetic. |
| **3D Hero Scene** | `three`, `@react-three/fiber`, `@react-three/drei` | Lazy-loaded desktop-only 3D interactive Earth and orbital arcs (`next/dynamic` with `ssr: false`). |
| **Payments (Deferred Pending `OD-08`)** | `PaymentProvider` adapter interface (candidate: `stripe`) | Decouples hosted Checkout, Billing Portal, and webhook verification behind a single configurable adapter; **Stripe is a candidate, not a final choice**, and gateway integration stays deferred until `OD-08` is approved. |
| **Email** | `resend` / `@sendgrid/mail` or `nodemailer` | Reliable transactional email delivery (verification, password reset, connection alerts, admin decisions). |

---

## 2. High-Level System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["User Browser / Mobile"]
        NextUI["Next.js React UI + Tailwind CSS\n(SSR / RSC + Client Interactive + Lazy 3D Globe)"]
    end

    subgraph Edge["CDN & Edge Layer"]
        Cloudflare["DNS / TLS / WAF / CDN"]
    end

    subgraph FrontendTier["Frontend Tier"]
        NextServer["Next.js App Router Server\n(SSR Public Pages, SEO Metadata, Route Handlers if needed)"]
    end

    subgraph BackendTier["API Tier (Node.js + Express.js)"]
        ExpressAPI["Express.js REST API (/api/v1)\nAuth | RBAC | Validation | Rate Limit | Business Logic"]
        WorkerJobs["Async Jobs / Email & Webhook Processors"]
    end

    subgraph DataAndExternal["Data & External Services"]
        MongoDB[("MongoDB Cluster\n(Users, Listings, Events, Messages, Audit Logs)")]
        PublicStorage["Object Storage (Public Bucket + CDN)\nLogos, Listing Photos, Public Brochures"]
        PrivateStorage["Object Storage (Private Bucket)\nVerification Docs, Confidential M&A Docs"]
        PaymentSvc["Configurable PaymentProvider\n(Deferred Pending OD-08; e.g., Stripe Candidate)"]
        EmailSvc["Transactional Email Provider"]
    end

    Client --> Cloudflare
    Cloudflare --> NextServer
    Cloudflare --> ExpressAPI
    NextServer -- "SSR Public Fetch (REST)" --> ExpressAPI
    NextUI -- "Authenticated API Calls (Credentials + Bearer)" --> ExpressAPI
    NextUI -- "Direct Presigned Upload/Download" --> PublicStorage
    NextUI -- "Signed URL (Owner/Admin Only)" --> PrivateStorage
    ExpressAPI --> MongoDB
    ExpressAPI --> PublicStorage
    ExpressAPI --> PrivateStorage
    ExpressAPI --> PaymentSvc
    PaymentSvc -- "Signed Webhooks" --> ExpressAPI
    ExpressAPI --> WorkerJobs
    WorkerJobs --> EmailSvc
```

---

## 3. Responsibilities by Architectural Layer

### 3.1 Next.js Frontend Responsibilities
- **Public SEO & SSR Rendering:** Server-render public landing (`/`), opportunity directories (`/opportunities/**`), detail pages (`/opportunities/[slug]`), and events (`/events/**`) with dynamic OpenGraph metadata and JSON-LD structured data.
- **Interactive Client Workspaces:** Authenticated dashboards (`/dashboard/**`), multi-step listing wizards, comparison matrices, messaging inbox, and `/admin/**` moderation panels.
- **3D Scene Isolation:** Dynamically load `@react-three/fiber` globe only on capable desktop/tablet viewports; serve static poster on mobile and `prefers-reduced-motion`.
- **Client State & Auth Flow:** Maintain in-memory short-lived access token (refreshed silently via `HttpOnly` refresh cookie against `/api/v1/auth/refresh`), wrap private routes in auth guards, and validate forms client-side via shared Zod schemas.

### 3.2 Express.js Backend Responsibilities
- **Single System of Record API (`/api/v1`):** All business logic, authorization, quota enforcement, database mutations, and third-party integrations reside cleanly inside Express.js—not duplicated across Next.js API routes.
- **Middleware Pipeline Order:**
  1. `requestId` & structured `pino-http` logging
  2. `helmet` security headers + strict `cors` whitelist
  3. Raw body capture for `/api/v1/webhooks/payments/:provider` (before JSON parser, for webhook HMAC signature verification)
  4. `express.json({ limit: '1mb' })` + `cookieParser()`
  5. Global + route-specific `rateLimit`
  6. `authenticate` (JWT verification) + `requireEmailVerified` + `requireRole(...)` + `requireOwnership(...)`
  7. `validate(zodSchema)`
  8. Controller → Service → Repository/Model layer
  9. Centralized `errorHandler` converting operational/validation errors into uniform JSON error envelopes.
- **Express Route Ordering & Reserved Slug Rule:** All static routes (`/me`, `/mine`, `/compare`, `/registrations/mine`, `/overview`) MUST be registered **before** dynamic parameterized routes (`/:slug`, `/:id`) in every Express router, and `slugify` validation MUST reject reserved path words (`mine`, `compare`, `new`, `registrations`, `me`).
- **Payment Provider Abstraction (`PaymentProvider`):** Define a clean provider interface (`createCheckoutSession`, `createBillingPortalSession`, `verifyAndParseWebhook`, `cancelSubscription`) in `src/modules/subscriptions/payment-provider.ts`. Live provider integration remains disabled/stubbed behind configuration until `OD-08` is approved; Stripe is evaluated as a candidate alongside regional/MoR options.

### 3.3 MongoDB Data Responsibilities
- Primary operational store for all entities (`users`, `refresh_tokens`, `profiles`, `organizations`, `opportunity_categories`, `opportunities`, `events`, `event_registrations`, `saved_opportunities`, `connections`, `conversations`, `messages`, `notifications`, `subscriptions`, `payments`, `verification_requests`, `investment_jurisdictions`, `reports`, `admin_activity_logs`).
- Enforce data integrity via Mongoose schema validation + MongoDB compound & partial unique indexes (e.g., partial unique index allowing only one active subscription per user while keeping historical records) + atomic updates (e.g., `$inc` with `$lt` capacity guard for event registrations).
- Leverage MongoDB Replica Set multi-document transactions for critical state changes (e.g., accepting a connection request + creating a conversation + issuing notification; approving verification + updating organization/listing + writing `admin_activity_logs`).

---

## 4. API Communication, Auth & Authorization Strategy

### 4.1 Frontend ↔ Backend Communication
- Uniform REST JSON contract under `/api/v1`.
- Standard success envelope (`meta` is `{}` for single-resource responses and contains pagination metadata for list responses):
  ```json
  {
    "success": true,
    "data": {},
    "meta": {}
  }
  ```
- Standard error envelope:
  ```json
  {
    "success": false,
    "error": {
      "code": "ERROR_CODE",
      "message": "Human-readable message",
      "details": [],
      "requestId": "request-id"
    }
  }
  ```

### 4.2 Authentication & Session Strategy
- **Visitor vs. Persisted Roles:** `guest` represents an unauthenticated visitor and is **never persisted**. Every persisted user in MongoDB holds `registered_user` plus any authorized business roles or `admin`.
- **Terms & Policy Tracking:** Registration records `acceptedTermsAt`, `acceptedTermsVersion`, and `acceptedPrivacyVersion` on `users`.
- **Access Token:** Short-lived JWT (`15 minutes`), signed with `RS256` or strong `HS256` secret, kept in **memory** in the React client (never `localStorage`, preventing XSS token exfiltration).
- **Refresh Token:** Opaque cryptographically random token (`7–30 days`), stored **hashed (SHA-256)** in MongoDB `refresh_tokens` collection and delivered via **`HttpOnly; Secure; SameSite=Lax` cookie** (`fd_refresh`) scoped to `/api/v1/auth`.
- **Rotation, Reuse Detection & Expired-Access Logout:** Every `/auth/refresh` call rotates the token and invalidates the old one; replay revokes the token family immediately. `POST /api/v1/auth/logout` reads the `fd_refresh` cookie directly (without requiring a valid access JWT) so users can always log out cleanly even after their 15-minute access token has expired.
- **Email Verification:** Signed, single-use hashed token stored with expiry (`24 hours`).

### 4.3 Authorization & Role Checks
Four composable Express middlewares:
1. `requireAuth`: Validates access token, loads user status (`active` vs. `suspended`), attaches `req.user`.
2. `requireEmailVerified`: Rejects (`403 EMAIL_NOT_VERIFIED`) if `emailVerified === false`.
3. `requireRoles([...allowedRoles])`: Checks intersection between `req.user.roles` and `allowedRoles` (supporting multi-role users).
4. `requireResourceAccess(resolver)`: Verifies MVP single-owner record ownership (`ownerUserId`), conversation `participantIds`, or `admin` override.

---

## 5. File Upload Strategy (Standardized Purposes & Public/Private Isolation)

All upload presign requests MUST specify one of three exact `purpose` values:

| `purpose` | Allowed Roles (`Auth+EV`) | Accepted MIME Types | Max Size | Bucket | Access Rule |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `public_media` | `registered_user` (avatar), `franchise_brand`, `business_owner`, `event_organiser`, `entrepreneur`, `investor` (with listing/org) | `image/jpeg`, `image/png`, `image/webp`, `application/pdf` *(no SVG)* | `10 MB` images, `15 MB` PDF | Public Bucket (CDN) | Public `publicUrl` returned and stored on profile/listing/event |
| `verification_doc` | `franchise_brand`, `business_owner`, `event_organiser`, `entrepreneur` (org/listing owner) | `application/pdf`, `image/jpeg`, `image/png` | `15 MB` | Private Bucket (No public access) | **Owner** or **`admin`** only via `60s` signed GET URL; `storageKey` never exposed publicly |
| `confidential_doc` | `business_owner`, `franchise_brand`, `entrepreneur` (listing owner) | `application/pdf`, `image/jpeg`, `image/png` | `20 MB` | Private Bucket (No public access) | **Owner**, **connection-granted counterparty**, or **`admin`** via `60s` signed GET URL; `storageKey` never exposed publicly |

```mermaid
sequenceDiagram
    participant U as User Browser
    participant API as Express.js API
    participant Pub as Public Object Bucket (CDN)
    participant Priv as Private Object Bucket (No Public Access)

    Note over U,Priv: Flow A: Public Media (Logo, Gallery, Brochure)
    U->>API: POST /api/v1/uploads/presign (purpose: public_media, mimeType, sizeBytes)
    API->>API: Validate Auth+EV, Role, MIME allowlist, Size Limit
    API-->>U: Presigned PUT URL (Public Bucket) + publicUrl
    U->>Pub: Direct PUT file
    U->>API: Save publicUrl in Listing / Profile / Event

    Note over U,Priv: Flow B: Private Verification / Confidential Docs
    U->>API: POST /api/v1/uploads/presign (purpose: verification_doc | confidential_doc, mimeType, sizeBytes)
    API->>API: Validate Auth+EV, Role, MIME allowlist, Size Limit
    API-->>U: Presigned PUT URL (Private Bucket) + storageKey
    U->>Priv: Direct PUT file
    U->>API: Attach storageKey to VerificationRequest / Opportunity.confidentialDocs
    Note over API,Priv: Later Authorized Download:
    U->>API: GET /api/v1/verifications/:id/documents/:docId (or /opportunities/:id/confidential-docs/:docId)
    API->>API: Verify Owner, Granted Connection, or Admin + Audit Log
    API-->>U: Short-lived (60s) Signed GET URL
```

- **Key Security Principle:** Private documents (`verification_doc`, `confidential_doc`) **never** receive public URLs and their `storageKey` values are stripped from all public API responses. Access happens strictly through short-lived (`60s`) presigned GET URLs generated after server-side authorization checks.

---

## 6. Validation, Error Handling, Logging & Environment Configuration

- **Validation:** Every incoming request passes through `validate({ body, query, params })` using strict Zod schemas (stripping unknown fields via `.strict()` or explicit pick, enforcing string lengths, exact integer minor-unit ranges like `financialMinMinor <= financialMaxMinor`, and valid MongoDB `ObjectId` formats).
- **Error Handling:** Typed `AppError` hierarchy (`ValidationError` 400, `UnauthorizedError` 401, `ForbiddenError` 403, `NotFoundError` 404, `ConflictError` 409, `QuotaExceededError` 402/403, `RateLimitError` 429). Unhandled errors return generic `500 INTERNAL_ERROR` with `requestId` (stack traces suppressed in production).
- **Logging:** Structured JSON logs (`pino`) shipped to stdout for cloud log aggregation. Sensitive fields (`password`, `token`, `cookie`, `authorization`, `registrationNumber`) explicitly redacted.
- **Environment Configuration:** Validated at boot using Zod (`env.ts`)—app refuses to start if `MONGODB_URI`, `JWT_ACCESS_SECRET`, `CORS_ORIGINS`, or storage keys are missing; `PAYMENT_PROVIDER` (`none | stripe | ...`) and provider secrets are required only when payment billing is enabled (post-`OD-08`). Separate `.env.example` committed (never real secrets).

---

## 7. Deployment Architecture

```mermaid
flowchart LR
    GitHub["GitHub Repository\n(PR Checks: Lint, Typecheck, Tests)"] --> CI["GitHub Actions CI/CD"]
    CI --> VercelOrContainer["Frontend: Vercel / Node Container\n(Next.js App)"]
    CI --> APIRuntime["Backend: Managed Node Container\n(Railway / Render / AWS ECS)"]
    VercelOrContainer --> MongoAtlas[("MongoDB Atlas\n(Replica Set + Automated Backups)")]
    APIRuntime --> MongoAtlas
    APIRuntime --> S3R2["S3 / Cloudflare R2\n(Public + Private Buckets)"]
```

- **Frontend Hosting:** Next.js deployed on Vercel (or containerized Node runner behind Cloudflare CDN) for global edge caching of public SSR pages.
- **Backend Hosting:** Express.js deployed as stateless autoscaling Node.js containers (`PORT` healthcheck `/api/v1/health`) with zero local disk state (uploads go directly to S3/R2).
- **Database Hosting:** MongoDB Atlas M10+ dedicated/replica-set cluster in production (automated daily snapshots, point-in-time recovery, TLS-only connections, IP allowlist/VPC peering).
- **GitHub Workflow:** Branch protection on `main`, feature branches (`feat/...`), automated PR checks (`typecheck`, `lint`, `unit/integration tests`), and staging → production promotion.

---

## 8. Proposed Repository Folder Structure

Using a clean monorepo (or dual top-level `apps/` + `docs/` layout inside one GitHub repo) allows sharing TypeScript types and Zod validation rules cleanly without altering the mandatory core stack:

```text
FranchiseDunia/
├── README.md
├── .github/
│   └── workflows/
│       ├── ci.yml                     # Lint, Typecheck, Test on PRs
│       └── deploy.yml                 # Staged deployment pipeline
├── docs/
│   └── phase-0/                       # Phase 0 planning & architecture docs (01–12)
├── apps/
│   ├── web/                           # Next.js + React + TypeScript + Tailwind CSS
│   │   ├── src/
│   │   │   ├── app/                   # App Router pages ((public), (auth), (dashboard), (admin))
│   │   │   ├── components/
│   │   │   │   ├── ui/                # Base buttons, inputs, badges, modals
│   │   │   │   ├── layout/            # Navbar, Footer, DashboardSidebar
│   │   │   │   ├── three/             # Lazy-loaded HeroGlobeCanvas & fallbacks
│   │   │   │   ├── opportunities/     # Cards, ComparisonTable, FilterBar
│   │   │   │   ├── events/            # EventCard, RegistrationModal
│   │   │   │   └── messaging/         # InboxList, MessageThread
│   │   │   ├── lib/                   # API client, token refresh manager, formatters
│   │   │   ├── hooks/                 # React Query hooks, reduced-motion hook
│   │   │   └── types/                 # Frontend view types
│   │   ├── public/                    # Static globe poster, city skyline vector, favicons
│   │   ├── tailwind.config.ts
│   │   └── package.json
│   └── api/                           # Node.js + Express.js + TypeScript + Mongoose
│       ├── src/
│       │   ├── config/                # env.ts (Zod), db.ts, storage.ts, payment.ts, logger.ts
│       │   ├── middleware/            # auth, rbac, validate, rateLimit, errorHandler
│       │   ├── modules/               # Feature-grouped Express modules
│       │   │   ├── auth/              # routes, controller, service, schemas
│       │   │   ├── users/
│       │   │   ├── profiles/
│       │   │   ├── organizations/
│       │   │   ├── opportunities/
│       │   │   ├── categories/
│       │   │   ├── events/
│       │   │   ├── saved/
│       │   │   ├── connections/
│       │   │   ├── messaging/
│       │   │   ├── notifications/
│       │   │   ├── subscriptions/
│       │   │   ├── verifications/
│       │   │   ├── investment-jurisdictions/
│       │   │   ├── reports/
│       │   │   ├── uploads/
│       │   │   └── admin/
│       │   ├── models/                # Mongoose schemas & indexes
│       │   ├── jobs/                  # Email dispatcher, subscription sync helpers
│       │   ├── utils/                 # AppError, pagination, slugify, signedUrl
│       │   ├── app.ts                 # Express app wiring
│       │   └── server.ts              # Process boot & graceful shutdown
│       └── package.json
└── packages/                          # Optional lightweight shared TS contracts (no runtime bloat)
    └── shared/                        # Shared enums, roles, Zod validation schemas, API types
```
