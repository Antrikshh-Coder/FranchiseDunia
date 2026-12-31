<div align="center">

<img src="docs/images/banner.svg" alt="FranchiseDunia: Discover opportunities. Build your future." width="100%">

<br>

[![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org) [![React](https://img.shields.io/badge/React_18-087EA4?style=for-the-badge&logo=react&logoColor=white)](https://react.dev) [![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org) [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0E7490?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com) [![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org) [![Express](https://img.shields.io/badge/Express-303030?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com) [![MongoDB](https://img.shields.io/badge/MongoDB-13804A?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com)

**[Live preview](https://franchisedunia.vercel.app/)** &nbsp;•&nbsp; **[Screenshots](#screenshots)** &nbsp;•&nbsp; **[Run it yourself](#run-it-yourself)** &nbsp;•&nbsp; **[API reference](docs/phase-0/08-api-specification.md)**

</div>

FranchiseDunia is a marketplace where investors, franchise brands, business owners and event organisers find each other. Visitors browse and compare opportunities without an account. Members connect, chat and register for events, and an admin team reviews listings and events before they go public.

<img src="docs/images/homepage.webp" alt="FranchiseDunia home page with a turning 3D globe" width="100%">

## Features

| Feature | What it does |
| :--- | :--- |
| **Explore and compare** | Search by keyword, category, country and currency, then compare up to four listings side by side |
| **Private business sales** | A confidential listing hides the company name until the owner approves a buyer |
| **Connect and chat** | Send an introduction. Once it is accepted, a private conversation opens |
| **Events** | Free registration with a pass code, calendar download, and links to paid events |
| **Member dashboard** | Listings, saved items, event passes, requests, messages and business verification |
| **Admin console** | Review listings, events, reports and verification requests, with a log of admin decisions |
| **Trust and safety** | Listing reports, email verification, password reset and rate limits |

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/images/explore.webp" alt="Explore page with search, filters and listing cards"><p align="center"><b>Explore opportunities</b></p></td>
    <td width="50%"><img src="docs/images/listing.webp" alt="Listing page with investment range, fee and royalty"><p align="center"><b>Listing details</b></p></td>
  </tr>
  <tr>
    <td><img src="docs/images/compare.webp" alt="Three franchise listings compared in a table"><p align="center"><b>Side-by-side comparison</b></p></td>
    <td><img src="docs/images/events.webp" alt="Events page with expos, workshops and summits"><p align="center"><b>Business events</b></p></td>
  </tr>
  <tr>
    <td><img src="docs/images/messages.webp" alt="Conversation between an investor and a brand"><p align="center"><b>Private messages</b></p></td>
    <td><img src="docs/images/admin.webp" alt="Admin console with listings waiting for review"><p align="center"><b>Admin review</b></p></td>
  </tr>
</table>

### On a phone

<p align="center">
  <img src="docs/images/phone-home.webp" alt="Home page on a phone" width="30%">
  &nbsp;
  <img src="docs/images/phone-explore.webp" alt="Explore page on a phone" width="30%">
  &nbsp;
  <img src="docs/images/phone-listing.webp" alt="Listing page on a phone" width="30%">
</p>

<sub>The businesses, people and events in these screenshots are made-up sample data.</sub>

## How it works

1. **List:** a brand or business owner creates a listing.
2. **Review:** an admin approves it, rejects it or asks for changes. Approved listings appear on Explore.
3. **Connect:** an investor compares listings and sends an introduction.
4. **Talk:** once the owner accepts, a private conversation opens in both dashboards.

## Built with

```mermaid
flowchart TB
    U[Browser] --> W["Web app<br/>Next.js, React, Tailwind CSS, Three.js"]
    W -->|"/api/v1"| S["API server<br/>Node.js, Express, Zod"]
    S --> D[("MongoDB<br/>Mongoose")]
    S -.->|optional| R[Resend emails]
    S -.->|optional| L[Cloudinary logos]
```

<details>
<summary><b>Project folders</b></summary>

```text
FranchiseDunia/
├── frontend/src/
│   ├── app/            Pages: home, explore, compare, events, dashboard, admin and more
│   ├── components/     Shared interface parts, including the 3D globe
│   ├── context/        Login session and pop-up messages
│   └── lib/            API client and formatting helpers
├── backend/src/
│   ├── routes/         API addresses under /api/v1
│   ├── controllers/    What each address does
│   ├── models/         MongoDB data models
│   ├── middleware/     Login checks, validation, rate limits and errors
│   ├── services/       Email, notifications and logo upload
│   ├── seed/           Sample data for local use
│   └── tests/          API tests
├── docs/               Product, design, architecture and API documents
└── presentation/       Business deck, demo video and script
```

</details>

## Run it yourself

You need **Node.js 20 or newer**, **npm**, and **MongoDB** running on your computer.

**1. Start the API** in one terminal. It runs on http://localhost:5001.

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

**2. Start the web app** in a second terminal.

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

**3. Open http://localhost:3000** and sign in with a demo account. The password for all three is `DemoPass123!`.

| Account | Email |
| :--- | :--- |
| Investor | `investor@demo.franchisedunia.local` |
| Franchise brand | `brand@demo.franchisedunia.local` |
| Admin | `admin@demo.franchisedunia.local` |

The demo accounts are for local use only and cannot sign in when `NODE_ENV=production`.

<details>
<summary><b>Tests and checks</b></summary>

```bash
(cd backend && npm run typecheck && npm run lint && npm run build && npm test)
(cd frontend && npm run typecheck && npm run lint && npm run build)
```

Run both lines from the main project folder. The tests need MongoDB. They use their own databases, whose names end in `_test`, and delete them afterwards. Set `TEST_MONGODB_URI` to use another server.

To check that the API is running, open http://localhost:5001/api/v1/health. Add `?strict=true` to get a `503` reply when MongoDB is not connected.

</details>

<details>
<summary><b>Backend settings</b></summary>

| Variable | Default | Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | `development` | Set to `production` on the live server |
| `MONGODB_URI` | empty | Without it the API starts but has no data |
| `JWT_SECRET` | local value | Required in production. Long and random |
| `CORS_ORIGINS` | `http://localhost:3000` | Web app addresses, comma separated |
| `AUTO_SEED_DEMO` | `true` in development only | The API refuses to start with `true` in production |
| `TRUST_PROXY` | `0` | Number of proxies in front of the API. If it is too low, all visitors share one rate limit |
| `EMAIL_MODE` | `console` in development, else `off` | `off`, `console`, `resend` or `smtp` |
| `RESEND_API_KEY`, `EMAIL_FROM`, `WEB_APP_URL` | empty | All three are needed for `EMAIL_MODE=resend` |
| `SMTP_USER`, `SMTP_PASSWORD` | empty | Needed with `WEB_APP_URL` for `EMAIL_MODE=smtp`. With Gmail, use an app password. `SMTP_HOST` defaults to `smtp.gmail.com` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | empty | Set all three to turn on logo upload. Without them the site works and the logo button is hidden |
| `RATE_LIMIT_ENABLED` | `true`, except in tests | |

With `EMAIL_MODE=off`, new accounts count as verified and password reset is not available. Then also build the web app with `NEXT_PUBLIC_DISABLED_FEATURES=passwordReset,emailVerification`.

In local work, emails are printed in the backend terminal, so copy the verification or reset link from there.

</details>

<details>
<summary><b>Going live and creating an admin</b></summary>

- **Web app:** set `API_ORIGIN` to the API server's address and `NEXT_PUBLIC_API_BASE_URL=/api/v1`. The web app then passes API calls on, so the login cookie stays on one address. These are read during the build.
- **API:** set `NODE_ENV=production`, a long random `JWT_SECRET`, `AUTO_SEED_DEMO=false`, and the settings above.
- **First admin**, from the `backend` folder with `MONGODB_URI` set:

```bash
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='at least 14 characters' npx tsx src/scripts/createAdmin.ts
```

</details>

## Project status

The marketplace, member dashboard, messaging, events and admin review all work. Still planned:

- Paid plans and online payment
- Private document uploads for business verification
- Investment listings, which stay off until each country is approved

## Documentation

<details>
<summary><b>All 12 planning and design documents</b></summary>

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

</details>

<br>

<div align="center">

**FranchiseDunia** &nbsp;•&nbsp; Connect. Collaborate. Grow.

[See who built it](https://github.com/Antrikshh-Coder/FranchiseDunia/graphs/contributors)

</div>
