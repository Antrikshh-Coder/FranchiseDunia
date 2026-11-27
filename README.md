# FranchiseDunia — Where Opportunities Become Businesses

<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel_Production-00DF8F?style=for-the-badge&logo=vercel&logoColor=black)](https://frontend-gamma-ten-nkzdpqmnsd.vercel.app)
[![GitHub Deployment](https://img.shields.io/badge/Deployment-Active-brightgreen?style=for-the-badge&logo=github)](https://github.com/Antrikshh-Coder/FranchiseDunia/deployments)
[![Next.js 14](https://img.shields.io/badge/Next.js-14_App_Router-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

**🌐 Live Production Application:** [https://frontend-gamma-ten-nkzdpqmnsd.vercel.app](https://frontend-gamma-ten-nkzdpqmnsd.vercel.app)

**📦 GitHub Repository:** [https://github.com/Antrikshh-Coder/FranchiseDunia](https://github.com/Antrikshh-Coder/FranchiseDunia)

</div>

---

FranchiseDunia is an India-first business opportunity marketplace connecting investors, entrepreneurs, franchise brands, business sellers, and event organizers through one unified digital platform.

Built in strict compliance with the **FranchiseDunia PRD v1.1**, the platform features a complete modern technology stack, procedural brand verification, confidential disclosure controls, structured enquiry management, and role-tailored dashboards.

---

## 🌟 Key Features

1. **Brand Identity & Design System**
   - Custom SVG Logo combining the stylized lime letter **F**, global opportunity network latches, and the subtle star of growth and ambition.
   - Modern premium Dark Teal (`#092C32`, `#062329`, `#16464A`) and Lime (`#C8F36A`, `#D9F995`) visual identity with crisp typography, generous spacing, and responsive rounded glassmorphism.
   - Reusable `Logo` component, favicons, glassmorphic cards, and lime accent indicators.

2. **Cinematic Golden & Lime Brand Reveal Intro**
   - High-performance, lightweight intro animation featuring glowing golden ambient light, smooth path-tracing of the FranchiseDunia F crest, and a seamless horizontal wordmark mask reveal.
   - Includes `Skip Intro`, persists via `localStorage`, and supports reduced-motion preferences.

3. **Multi-Pillar Marketplace Directory**
   - **Franchise Opportunities**: FOFO, FOCO, and FICO models across top sectors (QSR, Eyewear, Education, Wellness, Florist).
   - **Businesses for Sale (M&A)**: Operational acquisitions with asking prices, EBITDA, employee counts, and optional confidential identity masking.
   - **Joint Ventures & Partnerships**: Capital and distribution co-founder matching.
   - **Business Events & Expos**: National summits, B2B conclaves, and delegate pass registrations.
   - **Brand Directory**: Corporate parent profiles with MCA CIN/GST verification dossiers.

4. **Structured Enquiry & Lead Management Workflow**
   - Authenticated prospective investors/buyers submit direct inquiries.
   - Anti-duplicate spam protection (24-hour window per listing).
   - Listing owners receive real-time inquiries with live status updates: `New` ➔ `Contacted` ➔ `In Discussion` ➔ `Converted` ➔ `Closed`.

5. **6 Role-Tailored Dashboards**
   - **Investor Portfolio**: Budget & location criteria, watchlist/saved opportunities, and inquiry status tracker.
   - **Franchise Brand Desk**: Franchise listing CRUD, expansion management, and inbound investor lead workflow.
   - **Business Seller Portal**: Business-for-sale listings, confidentiality preference controls, and buyer communications.
   - **Entrepreneur & JV Hub**: Joint venture proposals and strategic alliance management.
   - **Event Organizer Console**: Publishing exhibitions, delegate ticket pricing, and registration tracking.
   - **Admin Governance**: Platform-wide metrics, moderation queue (1-click Approve / Reject / Request Corrections), brand verification desk, user account status toggle, and administrative audit logs.

---

## 🛠️ Technology Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Framer Motion, GSAP, Lucide React, Canvas-Confetti.
- **Backend**: Node.js, Express.js, TypeScript, REST API, Zod schema validation, JWT with HttpOnly cookies, bcryptjs.
- **Database**: MongoDB with Mongoose ODM (includes an automatic, resilient in-memory/demo fallback store for testing when local MongoDB daemon is not running).
- **Hosting & CI/CD**: Vercel (Frontend & Edge CDN), GitHub Actions (Automated Verification).

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js v18+ or v20+
- npm or pnpm
- MongoDB (optional for local dev; built-in resilient in-memory store activates if MongoDB is offline)

### 2. Backend Setup
```bash
cd backend
npm install
npm run build
npm start
```
*Backend runs on port `5000`: `http://localhost:5000/api`*

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run build
npm start
```
*Frontend runs on port `3000`: `http://localhost:3000`*

---

## 🔑 Demo Test Accounts

You can log in instantly using the demo accounts below or via the **One-Click Demo Roles** on the `/login` page:

| Role | Email | Password | Access Area |
| :--- | :--- | :--- | :--- |
| **Admin Director** | `admin@franchisedunia.com` | `Admin@123` | `/dashboard/admin` (Full Moderation, Brand Verification, Users) |
| **Investor** | `investor@franchisedunia.com` | `Demo@123` | `/dashboard/investor` (Portfolio, Watchlist, Inquiries) |
| **Franchise Brand** | `brand@franchisedunia.com` | `Demo@123` | `/dashboard/brand` (Franchise CRUD, Leads, Status Updates) |
| **Business Seller** | `seller@franchisedunia.com` | `Demo@123` | `/dashboard/seller` (Business Sales, Confidential Masking) |
| **Entrepreneur (JV)**| `partner@franchisedunia.com` | `Demo@123` | `/dashboard/entrepreneur` (Joint Ventures, Alliance Deals) |
| **Event Organizer** | `events@franchisedunia.com` | `Demo@123` | `/dashboard/organizer` (Expos, Summits, Registrations) |

---

## 📡 REST API Reference Summary

- `GET /api/health` — Service health & version
- `GET /api/stats` — Platform public metrics (Opportunities, verified brands, users, cities)
- `POST /api/auth/register` — Account registration with role selection
- `POST /api/auth/login` — Account authentication & token generation
- `GET /api/auth/me` — Authenticated user profile
- `GET /api/franchises` — Filterable franchise directory (`q`, `industry`, `location`, `businessModel`, `minInvestment`, `maxInvestment`)
- `POST /api/franchises` — Create new franchise listing (Brand / Admin)
- `GET /api/business-sales` — Filterable business-for-sale directory
- `POST /api/business-sales` — Create business sale listing
- `GET /api/partnerships` — Joint venture & strategic partnership listings
- `GET /api/events` — Upcoming exhibitions & B2B summits
- `GET /api/brands` — Verified corporate brands registry
- `POST /api/enquiries` — Submit direct inquiry against an opportunity
- `GET /api/enquiries/my-sent` — Investor's sent inquiry history
- `GET /api/enquiries/received` — Brand/seller's received inquiries
- `PUT /api/enquiries/:id/status` — Update inquiry status (`New`, `Contacted`, `In Discussion`, `Converted`, `Closed`)
- `POST /api/saved/toggle` — Save/unsave listing bookmark
- `GET /api/saved/my` — Get user's saved watchlist
- `GET /api/admin/overview` — Administrative KPIs & statistics
- `GET /api/admin/pending` — Moderation queue of pending listings
- `PUT /api/admin/approval/:type/:id` — Approve, reject, or request changes on listings
- `PUT /api/admin/brand-verify/:id` — Update brand verification status
- `GET /api/admin/users` — User management directory
- `PUT /api/admin/users/:id/status` — Toggle user account active/suspended
- `GET /api/admin/audit-logs` — Administrative audit history

---

## ⚖️ PRD v1.1 Operational Notice
FranchiseDunia operates as a discovery, information curation, and connection marketplace. Verification badges confirm procedural validation of public corporate filings and trademarks, and do not constitute an endorsement, profitability guarantee, or financial valuation certificate. Direct custody of funds, automatic valuations, and escrow are strictly out of scope for the MVP.
