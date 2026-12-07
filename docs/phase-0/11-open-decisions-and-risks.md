# 11 — Open Decisions & Risk Register: FranchiseDunia

**Document Status:** Phase 0 Draft — **Requires Stakeholder Review & Sign-Off**  
**Last Updated:** 2026-12-05  
**Scope:** Unresolved business, product, legal, and technical decisions requiring explicit approval before Phase 1 implementation, plus prioritized project risks and mitigations.

---

## 1. Open Business & Product Decisions (For Stakeholder Approval)

In accordance with Phase 0 rules, these decisions were **not** unilaterally finalized. Each includes options and a sensible recommendation for approval.

| ID | Decision Question | Options | Recommended Option & Rationale | Target Sign-Off |
| :--- | :--- | :--- | :--- | :--- |
| **OD-01** | **Unverified Listing Visibility:** Can a brand or business owner publish a listing immediately as `Unverified` (subject to baseline moderation), or must every listing pass full entity verification before appearing publicly? | **A.** Pre-publish lightweight moderation + optional/upgraded `Verified` badge<br>**B.** Block all listings until full document verification completes | **Option A** (except `investment` listings, which always require pre-publish admin review). Option A keeps supply onboarding fast while giving `Verified` listings clear visual trust distinction and `Verified Only` filter prominence. | Before Phase 2 |
| **OD-02** | **Investment Opportunities (`Module H`) Legal Clearance & Country Activation:** Investment publishing is **disabled by default** (`investment_jurisdictions.isPublishingEnabled: false`). Which initial countries should undergo formal legal review for activation? | **A.** Keep `investment` disabled globally at initial MVP launch; prioritize legal counsel review for top 2–3 launch countries post-launch<br>**B.** Complete legal counsel review for 1–2 initial jurisdictions before Phase 4 commercial launch | **Option A or B (strictly via `investment_jurisdictions` allowlist).** No jurisdiction may be enabled without documented legal counsel sign-off (`legalApprovalRef`, `legalApprovedAt`). | Before enabling any jurisdiction |
| **OD-03** | **Initial Geographic Launch Priority & Localization:** "Global from day one" is confirmed—which **languages** and **display currencies** are supported at MVP launch? | **A.** English UI + multi-currency display (`USD`, `EUR`, `GBP`, `INR`, `AED`, etc.) + global country taxonomy<br>**B.** Multi-language UI (i18n) from Day 1 | **Option A.** Launching with clean English UI + global country/timezone/currency data structures (`ISO 4217` / `ISO 3166-1` / `IANA`) enables global reach from day one without multiplying translation QA costs; add localized UI languages in Phase 5. | Before Phase 1 |
| **OD-04** | **Subscription Tiers, Pricing & Free Quotas:** What exact tier names, monthly/annual prices, and limits apply to Free vs. Paid subscriptions? | **A.** 3 tiers: *Free* (browse, save, e.g., 3 connection requests/mo, 1 draft), *Seeker Pro* (higher/unlimited connections, comparison tools), *Business / Brand Growth* (active listings, analytics, org storefront)<br>**B.** 2 simpler tiers: *Free* vs. *Pro* | **Option A (or B for MVP simplicity)** — Start with **Free + 2 clear paid tiers** (*Investor/Partner Pro* and *Brand/Owner Growth*) at transparent public pricing, avoiding custom-quote opacity while keeping MVP billing simple. Exact price points require founder/commercial approval. | Before Phase 4 |
| **OD-05** | **Paid `Sponsored` Placement Policy (vs. MVP Editorial `Featured`):** MVP supports non-paid admin-curated `editorialFeatured` listings. Confirm keeping **paid `Sponsored` placement** (`paidPromotion`) strictly deferred until Phase 5? | **A.** Allow paid `Sponsored` placement in Phase 4<br>**B.** Defer paid `Sponsored` placement strictly to Phase 5 (keep MVP curation strictly editorial and non-paid) | **Option B.** Keeps early marketplace discovery purely merit-, verification-, and editorial-based, with zero confusion between paid ads and verified trust. | Before Phase 4 |
| **OD-06** | **Event Ticketing Scope Confirmation:** MVP implements **native free RSVPs (`free_rsvp`) + external registration URL (`external_paid`)** with zero native checkout or organiser payouts. Confirm native paid ticketing stays deferred to Phase 5? | **A.** Confirmed: Free native RSVPs + external paid link in MVP; native paid ticketing in Phase 5<br>**B.** Pull native paid ticketing into Phase 4 | **Option A.** Avoids premature payment-split/connect payouts, VAT remittance, and refund complexity during MVP. | Before Phase 3 |
| **OD-07** | **Domain & Reverse-Proxy Deployment Topology:** Will Next.js (`franchisedunia.com`) and Express (`api.franchisedunia.com`) share a parent domain for `HttpOnly` refresh cookies? | **A.** Shared root domain (`app.` / apex + `api.`) or reverse proxy (`/api/v1/*` proxied to Express)<br>**B.** Separate unrelated domains | **Option A.** Sharing the root domain (`SameSite=Lax` cookie on `.franchisedunia.com` or path proxy) avoids third-party cookie blocking in Safari/Firefox. | Before Phase 1 |
| **OD-08** | **Payment Gateway Selection (`PaymentProvider`):** Which single configurable provider will back Module N subscriptions (e.g., Stripe candidate vs. Merchant of Record like Paddle vs. regional gateway)? **Payment integration remains deferred until approved.** | **A.** Candidate: Stripe (Subscriptions + Checkout + Tax)<br>**B.** Candidate: Merchant of Record (e.g., Paddle)<br>**C.** Regional gateway based on operating entity domicile | **Option A or B** depending on legal entity domicile and cross-border tax obligations. Architecture keeps `PaymentProvider` abstracted so **only one** approved gateway is integrated once decided. | Before Phase 4 |
| **OD-09** | **Franchise Brand & Business Owner Role Self-Selection vs. Gating:** Can any user select `franchise_brand` / `business_owner` in onboarding, or only when creating an Organization? | **A.** Self-select role freely in onboarding; listing submission requires Organization + moderation/verification<br>**B.** Require admin approval before assigning role | **Option A.** Smooth onboarding encourages legitimate signups while moderation + verification gates protect public marketplace quality. | Before Phase 1 |

---

## 2. Technical & Operational Risk Register

| Risk ID | Risk Description | Likelihood | Impact | Mitigation Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **R-01** | **Regulatory / Securities Non-Compliance on Investment & Franchise Claims** | Medium | Critical | Mandatory legal review (Doc 09 Section 7); strict non-broker/non-guarantee disclaimers; pre-publish admin approval on all `investment` listings; zero in-platform escrow/investment processing. |
| **R-02** | **Fake Listings, Scam Inquiries & Impersonation** | High | High | Mandatory email verification before connecting/publishing; admin verification queue for `Verified` badge; monthly connection quotas + cooldowns; user reporting + immutable audit logs. |
| **R-03** | **Confidential Business-for-Sale Data Leakage** | Medium | Critical | `confidentialMode` field projection at API level; isolated private S3/R2 bucket with `60s` signed URLs; seller-controlled `confidentialAccessGranted` per connection. |
| **R-04** | **3D Globe Performance Degradation on Mobile / Low-End Devices** | Medium | Medium | Static high-DPI poster SSR first; dynamic Three.js load on desktop/tablet only (`>= 768px`); `prefers-reduced-motion` bypass; pause `useFrame` when off-screen. |
| **R-05** | **Empty Marketplace ("Cold Start") Eroding User Trust** | High | High | Curate genuine launch partners/brands before public marketing; never fabricate counts or fake stories; conditionally hide empty Success Stories / Featured sections gracefully. |
| **R-06** | **Payment Webhook Desynchronization** | Low | High | Store `(providerName, providerEventId)` unique index for idempotency; verify cryptographic signatures; implement `/subscriptions/me` sync fallback and billing reconciliation alerts. |
| **R-07** | **Malicious File Uploads (XSS via SVG / Malware PDFs)** | Medium | High | Disallow `.svg` uploads completely; restrict to `png/jpg/webp/pdf`; serve from separate storage origin with `Content-Disposition: attachment` and `nosniff`; plan antivirus scanning in Phase 5. |
| **R-08** | **Two-Sided Multi-Role Permission Complexity (Bugs in AuthZ)** | Medium | High | Centralize Express RBAC & ownership middleware (`requireRoles`, `requireResourceAccess`); write comprehensive negative permission tests (`403` assertions) for every endpoint. |

---

## 3. Readiness Gate Before Starting Phase 1

Phase 1 (Application Setup & Coding) **MUST NOT** begin until stakeholders review Phase 0 deliverables (`01` through `12`) and confirm:
1. Approval of the core architecture & supporting library list (`06-system-architecture.md`).
2. Decisions on **OD-01, OD-03, OD-07, OD-09** (immediate Phase 1/2 blockers).
3. Assignment of legal counsel review tracks for **Doc 09 Section 7** prior to commercial launch.
