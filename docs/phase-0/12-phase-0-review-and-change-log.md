# 12 — Phase 0 Architecture Review & Change Log: FranchiseDunia

**Document Status:** Phase 0 Final Patch Applied (Awaiting Founder Approval)  
**Last Updated:** 2026-12-05  
**Scope:** Summary of architectural inconsistencies identified during the Phase 0 technical review and final patch, exact revisions applied across Docs `01`–`11` and `README.md`, unresolved founder decisions, remaining risks, and Phase 1 readiness checklist.

---

## 1. Issues Identified & Changes Made

| # | Issue Identified | Resolution / Change Made | Documents Affected |
| :--- | :--- | :--- | :--- |
| **1** | **Inconsistent API Response Envelopes:** Some endpoints omitted `meta: {}` or abbreviated response examples without the full `{ success, data, meta }` / `{ success, error }` wrapper. | Standardized **Success** (`{ "success": true, "data": {}, "meta": {} }`) and **Error** (`{ "success": false, "error": { "code", "message", "details", "requestId" } }`) across all architecture docs and every endpoint table + concrete JSON examples. | `06`, `08` |
| **2** | **Upload Purpose Mismatch:** Architecture Mermaid diagram used `public_listing_media` instead of `public_media`, and role/size/MIME/storage rules were scattered. | Standardized exact upload `purpose` enum to `public_media`, `verification_doc`, and `confidential_doc` everywhere, with a unified role, MIME allowlist (no SVG), size limit, bucket, and private `storageKey` protection matrix. | `04`, `06`, `08`, `09`, `10` |
| **3** | **Hardcoded Payment Gateway (Stripe):** Architecture, DB, API, and Roadmap treated Stripe as a finalized dependency despite `OD-08` being unresolved. | Defined a configurable `PaymentProvider` adapter interface (`src/modules/subscriptions/payment-provider.ts`), moved webhook route to `/api/v1/webhooks/payments/:provider`, replaced hardcoded `provider: "stripe"` with configurable `providerName`, documented Stripe strictly as a candidate, and kept integration deferred until `OD-08` is approved. | `02`, `03`, `06`, `07`, `08`, `09`, `10`, `11`, `README.md` |
| **4** | **Ambiguous Event Ticketing Scope:** Events module referenced paid ticket tiers alongside free RSVPs without strictly locking MVP scope. | Scoped MVP Events (`Module I`) strictly to **native `free_rsvp` registration** and **`external_paid` external registration URLs** (`externalRegistrationUrl`), explicitly excluding native paid ticket checkout and organiser payouts/connect until Phase 5. | `01`, `02`, `03`, `04`, `05`, `07`, `08`, `10`, `11` |
| **5** | **Conflated Featured vs. Paid Promotion:** A single `isFeatured` flag conflated MVP editorial curation with future paid promotion. | Separated into three independent controls: `verificationStatus` (admin trust), `editorialFeatured` (MVP admin-curated non-paid `Featured` badge), and `paidPromotion` (Phase 5 deferred `Sponsored` badge). Added `/api/v1/admin/listings/:id/editorial-feature` and distinct UI badges. | `01`, `02`, `03`, `04`, `05`, `07`, `08`, `09`, `10`, `11` |
| **6** | **Unique Index Blocked Subscription History:** `{ userId: 1 }` unique index on `subscriptions` prevented retaining `canceled`, `expired`, or `replaced` subscription records. | Replaced with a **MongoDB partial unique index** on `{ userId: 1 }` restricted to `{ status: { $in: ["active", "trialing", "past_due", "incomplete"] } }`, added `replacedBySubscriptionId`, `canceledAt`, `endedAt`, historical query index `{ userId: 1, createdAt: -1 }`, and transaction + webhook idempotency documentation. | `02`, `06`, `07`, `08`, `10` |
| **7** | **Persisted vs. Visitor Role Ambiguity:** `guest` appeared alongside persisted roles in summaries without an explicit persistence boundary. | Clarified across RBAC, PRD, Architecture, DB, and API docs that `guest` is strictly an unauthenticated visitor concept and **never persisted**; every persisted `User` carries `registered_user` plus authorized business roles or `admin`. | `02`, `03`, `06`, `07`, `08`, `10` |
| **8** | **Insufficient Investment Jurisdiction Controls:** Investment opportunities lacked a default-disabled database-backed country allowlist. | Added `investment_jurisdictions` collection (default `isPublishingEnabled: false`), `/api/v1/investments/jurisdictions`, and admin `/api/v1/admin/investment-jurisdictions/:countryCode` endpoints requiring documented legal counsel sign-off (`legalApprovalRef`, `approvedByLegalCounsel`, `legalApprovedAt`) before enabling any country, alongside mandatory pre-publish moderation, risk banners, and explicit non-authorisation disclaimers. | `02`, `03`, `04`, `06`, `07`, `08`, `09`, `10`, `11` |
| **9** | **Floating-Point & Cross-Currency Monetary Risks:** `financialMin`, `royaltyPercent`, and budget fields used plain numbers without minor-unit precision or currency-scoped filtering rules. | Standardized all monetary values as **integer minor units** (`*Minor`: `financialMinMinor`, `financialMaxMinor`, `franchiseFeeMinor`, `askingPriceMinor`, `amountMinor`, etc.) paired with ISO 4217 `currency`, and percentages as integer **basis points** (`royaltyBps`). Enforced mandatory `currency` parameter for range filtering (`400 CURRENCY_REQUIRED_FOR_RANGE`) so different currencies are never compared as equivalent. | `02`, `03`, `04`, `06`, `07`, `08`, `10` |
| **10** | **Additional Technical Inconsistencies:** Logout failed on expired access JWT; Express route ordering unguarded; missing terms timestamp/version; unclear MVP org membership; inconsistent status enums; event privacy/consent edge cases. | (a) Changed `POST /api/v1/auth/logout` to `Refresh Cookie` access so logout works even with an expired JWT; (b) Documented Express static-before-dynamic route ordering (`/mine`, `/compare`, `/me`, `/registrations/mine`) + reserved slug blocklist; (c) Added `acceptedTermsAt`, `acceptedTermsVersion`, `acceptedPrivacyVersion` to `users` & `/auth/register`; (d) Locked MVP organizations to single `ownerUserId` (Phase 5 teams); (e) Unified `VerificationRequest.status` & `verificationStatus` (`pending \| verified \| rejected \| resubmission_required \| revoked`); (f) Documented `shareProfileWithOrganiser` consent & `virtualJoinUrl` projection boundaries; (g) Added `/api/v1/admin/events` & `/api/v1/admin/events/:id/decision`. | `02`, `03`, `06`, `07`, `08`, `09`, `10` |

### 1.1 Final Phase 0 Patch Corrections

| # | Patch Finding | Exact Correction Applied | Documents Affected |
| :--- | :--- | :--- | :--- |
| **P1** | **Duplicate `investment_jurisdictions` Sections in DB Doc:** Repeated `### 3.17 investment_jurisdictions` blocks appeared outside Section 3. | Removed the 3 duplicate blocks, restored clean `---` dividers, kept one authoritative `### 3.17 investment_jurisdictions` inside Section 3, and added a Table of Contents to `07-database-design.md`. | `07` |
| **P2** | **`sparse unique` Subscription Index Risk:** `{ providerName: 1, providerSubscriptionId: 1 }` marked `sparse unique` risks collisions when free subscriptions store explicit `providerSubscriptionId: null`. | Replaced with a **partial unique index** (`partialFilterExpression: { providerSubscriptionId: { $type: "string" } }`) and documented why free-tier records (`null`) must not collide. | `07` |
| **P3** | **Investment Jurisdiction Governance Gaps:** Needed stronger anti-self-certification, private legal evidence retention, and mandatory audit logging. | Restricted enable/disable strictly to `admin`, retained private legal memo via `legalApprovalDocStorageKey` + `GET /api/v1/admin/investment-jurisdictions/:countryCode/approval-doc`, enforced no admin self-certification (`legalCounselEmail !== adminUser.email`, `403 CANNOT_SELF_CERTIFY_LEGAL_APPROVAL`), required immutable `admin_activity_logs` on every change, and preserved default-disabled state. | `02`, `07`, `08`, `09` |
| **P4** | **Subscription API Unconfigured Behavior:** Needed explicit guarantee of no mock/fake checkout responses and free-plan independence. | Clarified that `POST /api/v1/subscriptions/checkout` and `POST /api/v1/subscriptions/portal` strictly return `503 BILLING_PROVIDER_NOT_CONFIGURED` until `OD-08` is approved and configured (zero fake/mock checkout responses), while Free-plan entitlements and quotas (`GET /plans`, `GET /subscriptions/me`) operate independently. | `02`, `08` |

---

## 2. Decisions Still Awaiting Founder Approval

Phase 0 deliberately preserves all unresolved business, commercial, and legal decisions in [11-open-decisions-and-risks.md](11-open-decisions-and-risks.md):

1. **`OD-01` (Unverified Listing Visibility):** Pre-publish baseline moderation with `Unverified` label vs. blocking all public listings until full document verification.
2. **`OD-02` (Investment Jurisdiction Activation):** Which initial countries undergo legal counsel review to enable `investment_jurisdictions` (remains **disabled everywhere by default**).
3. **`OD-03` (MVP Launch Language & Display Currencies):** Confirm English UI + multi-currency/timezone support in MVP with i18n deferred to Phase 5.
4. **`OD-04` (Subscription Tier Names, Pricing & Quotas):** Exact Free vs. Paid tier limits and pricing.
5. **`OD-05` (Phase 5 Paid `Sponsored` Placement):** Confirm keeping paid promotion deferred to Phase 5 while MVP uses admin `editorialFeatured` only.
6. **`OD-06` (MVP Event Ticketing Scope):** Confirm keeping native free RSVPs + external paid links in MVP and native paid ticketing in Phase 5.
7. **`OD-07` (Domain / Cookie Topology):** Confirm shared root domain or path reverse proxy for `fd_refresh` cookies.
8. **`OD-08` (Payment Provider Selection):** Approve the single `PaymentProvider` (e.g., Stripe candidate vs. Merchant of Record vs. regional gateway) before billing implementation in Phase 4.
9. **`OD-09` (Self-Service Role Selection):** Confirm onboarding role selection vs. admin-gated business roles.

---

## 3. Remaining Key Risks

- **Regulatory & Securities Exposure (`R-01`):** Mitigated technically by default-disabled `investment_jurisdictions` + mandatory legal sign-off fields + non-authorisation disclaimers, but still requires qualified external legal counsel review per target jurisdiction (Doc 09 Section 7).
- **Marketplace Cold Start (`R-05`):** Mitigated by zero fabricated stats/testimonials and conditional hiding of empty sections; requires curated real partner onboarding prior to public launch.
- **Cross-Currency Comparison Expectations (`R-09` — UX):** Strictly scoping range filters to a single `currency` prevents invalid math; if founders want multi-currency range search later, an indicative daily FX normalization layer (`indicativeUsdMinMinor`) can be added in Phase 5 with non-binding FX disclaimers.
- **Authorization Complexity Across Multi-Role Users (`R-08`):** Mitigated by composable Express middlewares (`requireAuth`, `requireEmailVerified`, `requireRoles`, `requireResourceAccess`) and mandatory negative `403` integration tests in Phases 1–3.

---

## 4. Final Phase 0 Readiness Checklist

- [x] **Mandatory Core Stack Preserved:** Next.js, React, TypeScript, Tailwind CSS, Node.js, Express.js, MongoDB, Git, GitHub intact across every doc.
- [x] **No Application Code / Packages / DB Initialized:** Workspace contains only `README.md` and `docs/phase-0/01`–`12`.
- [x] **Response Envelopes Standardized:** `{ success: true, data, meta }` and `{ success: false, error: { code, message, details, requestId } }` applied everywhere.
- [x] **Upload Purposes Standardized:** `public_media`, `verification_doc`, `confidential_doc` aligned across `04`, `06`, `08`, `09`, `10`.
- [x] **Payment Provider Configurable & Deferred:** `PaymentProvider` abstraction documented; Stripe marked candidate pending `OD-08`.
- [x] **Event Scope Locked for MVP:** `free_rsvp` + `external_paid` only; no native paid checkout or payouts in MVP.
- [x] **Verification / Editorial / Paid Promotion Separated:** Three independent fields and permission gates across DB, API, UI, and Security docs.
- [x] **Subscription History & Partial Indexes Validated:** Partial unique index on active/open subscription statuses AND partial unique index on `{ providerName: 1, providerSubscriptionId: 1 }` (`$type: "string"`) so free-tier records never collide.
- [x] **Subscription Billing Guardrails Verified:** Checkout/portal strictly return `503 BILLING_PROVIDER_NOT_CONFIGURED` until `OD-08` is approved and configured; free-tier entitlements operate independently with zero fake payments.
- [x] **Visitor vs. Persisted Roles Clarified:** `guest` never persisted; `registered_user` mandatory on all persisted accounts.
- [x] **Investment Jurisdiction Gating Hardened:** Default-disabled in `investment_jurisdictions`; admin-only toggle, retained private legal evidence (`legalApprovalDocStorageKey`), no admin self-certification, and mandatory immutable `admin_activity_logs` on every change.
- [x] **Exact Monetary Modeling Applied:** Integer minor units (`*Minor`) + ISO 4217 `currency` + `royaltyBps` + currency-scoped filtering.
- [ ] **Founder Sign-Off Obtained:** *Pending explicit user/founder approval before starting Phase 1.*
