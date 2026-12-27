# FranchiseDunia

**Global Business Opportunity & Networking Ecosystem**

> **Project Status:** **Phase 0 Blueprint Complete + Initial Full-Stack Foundation & Landing Experience Implemented**  
> Frontend (`Next.js` + `Three.js` / `React Three Fiber`), Express API foundation (`GET /api/v1/health`), and MongoDB connection + initial Mongoose schema foundations are implemented. Full authentication, listings CRUD, messaging, verification queues, and billing remain scheduled for subsequent phases.

---

## 1. Product Vision

**FranchiseDunia** is a global ecosystem connecting franchise investors, franchise brands, entrepreneurs, business owners/sellers, investors, strategic partners, joint venture partners, and event organisers—enabling users to discover business opportunities, compare listings, connect with verified counterparties, and explore global business exhibitions and events.

### Core Opportunity Categories
1. **Franchise Opportunities**
2. **Businesses for Sale**
3. **Joint Ventures**
4. **Strategic Partnerships**
5. **Investment Opportunities**
6. **Exhibitions and Business Events**

### Confirmed Product Decisions
- **Target Market:** Global from day one.
- **Browsing:** Public users can browse and search opportunities without logging in.
- **Connecting:** Users must register and log in (with verified email) to connect, message, RSVP, or publish.
- **Revenue:** Freemium and paid subscriptions.
- **Verification:** Business listings require administrator approval for `Verified` status (strictly independent of paid promotion).
- **Rollout:** Build the complete ecosystem and release it in controlled phases.

---

## 2. Mandatory Technology Stack & Restrictions

The following core stack is **mandatory** and MUST NOT be substituted:

| Layer | Mandatory Technology | Notes |
| :--- | :--- | :--- |
| **Frontend** | **Next.js, React, TypeScript, Tailwind CSS** | App Router SSR for public discovery + client workspaces |
| **Backend** | **Node.js, Express.js** | TypeScript REST API under `/api/v1` |
| **Database** | **MongoDB** | Primary operational store (Mongoose ODM recommended) |
| **Version Control** | **Git, GitHub** | PR checks, branch protection, CI/CD |
| **3D Hero (Supporting)** | **Three.js, React Three Fiber, Drei, GSAP (evaluated)** | Lazy-loaded desktop-only 3D globe with mobile static fallback & reduced-motion support |

Supporting libraries (e.g., `mongoose`, `zod`, `argon2`, `helmet`, `pino`, `@aws-sdk/client-s3`, plus a configurable `PaymentProvider` adapter pending `OD-08` approval) are strictly additive and documented in [06-system-architecture.md](docs/phase-0/06-system-architecture.md).

---

## 3. Phase 0 Documentation Index

All Phase 0 deliverables reside in `docs/phase-0/`:

| # | Document | Summary |
| :--- | :--- | :--- |
| 01 | [Product & Market Research](docs/phase-0/01-product-research.md) | Verified competitor analysis (Franchise Direct, Franchise Gator, BusinessesForSale, BizBuySell, DealStream, Eventbrite, LinkedIn) & differentiation gaps |
| 02 | [Product Requirements (PRD)](docs/phase-0/02-product-requirements.md) | Functional requirements across Modules A–Q, business rules, dependencies, and MVP vs. Later-Phase scope |
| 03 | [User Roles & User Journeys](docs/phase-0/03-user-roles-and-journeys.md) | Multi-role RBAC permission matrix (8 roles) and 8 end-to-end user journeys with Mermaid flowcharts |
| 04 | [UI/UX Design System](docs/phase-0/04-ui-ux-design-system.md) | Color palette (HEX), typography, spacing, breakpoints, glassmorphism tokens, and component inventory |
| 05 | [Landing Page Design Specification](docs/phase-0/05-landing-page-design-specification.md) | Reference-aligned landing page layout, hero copy, responsive layouts, 3D scene & animation specs, fallbacks |
| 06 | [System Architecture](docs/phase-0/06-system-architecture.md) | Core & supporting stack, configurable `PaymentProvider`, standardized upload purposes, auth/RBAC, Mermaid diagrams & folder structure |
| 07 | [Database Design (MongoDB)](docs/phase-0/07-database-design.md) | Collection schemas, minor-unit monetary model, partial unique subscription index, `investment_jurisdictions`, ER diagram & examples |
| 08 | [REST API Specification](docs/phase-0/08-api-specification.md) | Standardized `{ success, data, meta }` / `{ success, error }` `/api/v1` endpoints, route ordering, auth tiers & examples |
| 09 | [Security & Compliance](docs/phase-0/09-security-and-compliance.md) | OWASP Top 10, cookie/JWT security, private doc isolation, investment jurisdiction gating, non-guarantee disclaimers & legal checklist |
| 10 | [Development Roadmap](docs/phase-0/10-development-roadmap.md) | Phased execution plan (Phases 1–5) with MVP free-RSVP events, deferred payment provider (`OD-08`) & Phase 5 sponsored placement |
| 11 | [Open Decisions & Risks](docs/phase-0/11-open-decisions-and-risks.md) | Unresolved business/legal/technical decisions (`OD-01`–`OD-09`) with recommendations + project risk register |
| 12 | [Phase 0 Review & Change Log](docs/phase-0/12-phase-0-review-and-change-log.md) | Architecture review findings, corrections applied across Docs `01`–`11`, remaining decisions/risks & readiness checklist |

---

## 4. Implemented Repository Structure

```text
FranchiseDunia/
├── frontend/                  # Next.js 15 + React + TypeScript + Tailwind CSS + Three.js / R3F
│   ├── src/
│   │   ├── app/               # Home (/), /explore, /compare, /opportunities/[slug], /events, /login, /register, /dashboard, /dashboard/listings/new, /admin, /about, /pricing, legal routes
│   │   ├── components/        # Navbar, Footer, Hero, 3D EarthGlobeCanvas, CategoryPanel, Sections, Cards
│   │   ├── context/           # AuthContext (JWT + HttpOnly session state)
│   │   ├── data/              # Offline fallback sample dataset (marked clearly as sample data)
│   │   ├── hooks/             # usePrefersReducedMotion
│   │   ├── lib/               # api.ts client & currency/range formatters
│   │   └── types/             # Marketplace TypeScript types
│   └── .env.example
├── backend/                   # Node.js + Express.js + TypeScript + Mongoose + Zod
│   ├── src/
│   │   ├── config/            # env.ts, database.ts, logger.ts
│   │   ├── controllers/       # auth, opportunity, event, saved, connection, verification, admin, health
│   │   ├── middleware/        # auth, requestId, httpLogger, validate, notFound, errorHandler
│   │   ├── models/            # User, Organization, Opportunity, Event, EventRegistration, SavedOpportunity, Connection, Conversation, Message, VerificationRequest, AdminActivityLog, InvestmentJurisdiction
│   │   ├── routes/            # /api/v1/* REST router
│   │   ├── seed/              # Idempotent sample seed for local evaluation
│   │   ├── services/          # health.service.ts
│   │   ├── tests/             # Node integration tests for health & error envelopes
│   │   └── utils/             # AppError, apiResponse, jwt, password, asyncHandler
│   └── .env.example
├── docs/phase-0/              # Preserved Phase 0 discovery, UX, architecture & compliance specs
└── README.md
```

---

## 5. Local Installation & Development Instructions

### Prerequisites
- Node.js `v20+` (verified on `v22.21.1`) and npm `v10+`
- MongoDB running locally on `27017` (`mongodb://127.0.0.1:27017/franchisedunia`) or MongoDB Atlas URI

### Backend Setup (`http://localhost:5001`)
```bash
cd backend
cp .env.example .env
npm install
npm run build
MONGODB_URI=mongodb://127.0.0.1:27017/franchisedunia PORT=5001 AUTO_SEED_DEMO=true npm run start
```
- **API Health Endpoint:** `GET http://localhost:5001/api/v1/health`
  - Returns `{ success: true, data: { api: "ok", server: { ... }, database: { status: "connected" | "unconfigured" | "unavailable" } }, meta: {} }`.
  - Pass `?strict=true` for readiness probes (`503 DATABASE_UNAVAILABLE` when MongoDB is not connected).
- **Backend Checks:** `npm run typecheck && npm run lint && npm run build && npm test`
  - The tests need MongoDB. They use their own databases, whose names end in `_test`, and delete them afterwards. Set `TEST_MONGODB_URI` to use another server.
- **Emails:** in local work they are printed in the backend terminal (`EMAIL_MODE=console`), so copy the verification or reset link from there.
- **Create an admin:** `ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='at least 14 characters' npx tsx src/scripts/createAdmin.ts` (uses `MONGODB_URI`)

#### Backend settings

| Variable | Default | Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | `development` | Set to `production` on the live server |
| `MONGODB_URI` | empty | Without it the API starts but has no data |
| `JWT_SECRET` | local value | Required in production. Long and random |
| `CORS_ORIGINS` | `http://localhost:3000` | Web app addresses, comma separated |
| `AUTO_SEED_DEMO` | `true` in development only | The API refuses to start with `true` in production |
| `TRUST_PROXY` | `0` | Number of proxies in front of the API. If it is too low, all visitors share one rate limit |
| `EMAIL_MODE` | `console` in development, else `off` | `off`, `console` or `resend` |
| `RESEND_API_KEY`, `EMAIL_FROM`, `WEB_APP_URL` | empty | All three are needed for `EMAIL_MODE=resend` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | empty | Set all three to turn on logo upload. Without them the site works and the logo button is hidden |
| `RATE_LIMIT_ENABLED` | `true`, except in tests | |

With `EMAIL_MODE=off`, new accounts count as verified and password reset is not available. Then also build the web app with `NEXT_PUBLIC_DISABLED_FEATURES=passwordReset,emailVerification`.

### Frontend Setup (`http://localhost:3000`)
```bash
cd frontend
cp .env.example .env.local
npm install
npm run build
PORT=3000 npm run start
```
- **Live site:** set `API_ORIGIN` to the API server's address and `NEXT_PUBLIC_API_BASE_URL=/api/v1`. The web app then passes API calls on, so the login cookie stays on one address. These are read during the build.
- **Frontend Checks:** `npm run typecheck && npm run lint && npm run build`

### Seeded Evaluation Credentials (`AUTO_SEED_DEMO=true`, Password: `DemoPass123!`)
For local use only. These accounts cannot sign in when `NODE_ENV=production`.
- **Investor Demo Account:** `investor@demo.franchisedunia.local`
- **Franchise Brand Demo Account:** `brand@demo.franchisedunia.local`
- **Admin Moderator Demo Account:** `admin@demo.franchisedunia.local`

*(Note: Seeded businesses and events are illustrative sample records marked with `isSampleSeed: true`.)*

---

## 6. Current Implementation Status & Known Limitations
- **Implemented:**
  - Interactive 3D homepage (`Three.js` + `@react-three/fiber` + `TubeGeometry` arcs + `HolographicPedestal` + waterfront skyline backdrop + `GSAP`), executive investor briefing modal & project intro strip.
  - Multi-role JWT + `HttpOnly` cookie authentication (`/login`, `/register`, `/api/v1/auth/*`).
  - Live MongoDB opportunity discovery (`/explore`), native-currency side-by-side comparison (`/compare`), opportunity detail & confidential teaser gating (`/opportunities/[slug]`), and multi-category opportunity creation wizard (`/dashboard/listings/new`) with default-disabled `403 JURISDICTION_NOT_ENABLED` compliance enforcement on `investment` offerings.
  - Global events hub (`/events`) with free native RSVP pass codes (`FD-*`) and atomic capacity tracking, plus external paid registration links.
  - Authenticated member workspace (`/dashboard`) for managing listings, bookmarks, event passes, incoming/outgoing connection requests, 1:1 conversations/messages, and business verification dossiers.
  - Admin governance console (`/admin`) with verification approval/rejection/revocation queue, investment jurisdiction allowlist inspector, and immutable `AdminActivityLog` audit trail.
  - Admin approval for new and edited listings and events, owner edit / pause / resume / archive, enquiry status with history, email verification, password reset, activity emails, listing reports and rate limits. See [section 13 of the API specification](docs/phase-0/08-api-specification.md).
- **Deferred / Scheduled for Subsequent Production Hardening:**
  - Configurable paid checkout & billing portal (`503 BILLING_PROVIDER_NOT_CONFIGURED` pending founder selection under `OD-08`).
  - Object storage (`S3`/`R2`) binary document upload streaming for `verification_doc` and `confidential_doc` files.
