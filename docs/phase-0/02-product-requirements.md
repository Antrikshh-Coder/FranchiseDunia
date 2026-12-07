# 02 — Product Requirements Document (PRD): FranchiseDunia

**Document Status:** Phase 0 Draft  
**Last Updated:** 2026-12-05  
**Scope:** Functional requirements across all 17 product modules (A–Q), global business rules, and MVP vs. Later-Phase scoping.

---

## 1. Product Vision & Confirmed Requirements

**FranchiseDunia** is a global business opportunity and networking ecosystem connecting franchise investors, franchise brands, entrepreneurs, business owners/sellers, investors, strategic partners, joint venture partners, and event organisers.

### Confirmed Decisions (Non-Negotiable Constraints)
1. **Global from Day One:** Multi-country/region support, currency display conventions, timezones (especially for events), and internationalized metadata.
2. **Public Browsing:** Unauthenticated guests can discover, search, filter, and compare public listings and events.
3. **Authenticated Connecting:** Users must register and log in to send connection requests, message counterparties, RSVP to events, save opportunities, or submit listings.
4. **Freemium & Paid Subscriptions:** Free baseline access paired with paid subscription plans unlocking higher limits, advanced filters, analytics, or expanded publishing quotas.
5. **Admin-Approved Verification:** Business listings and organizations require administrator review and approval to carry a `Verified` badge. Verification is strictly independent of paid promotion or subscription tier.
6. **Controlled Phased Release:** The full 17-module ecosystem is designed coherently, with a focused MVP prioritized first and advanced capabilities delivered in subsequent phases.

---

## 2. Canonical Role & Category Definitions

- **Visitor vs. Persisted Roles:**
  - `guest`: Represents an **unauthenticated visitor** only; **never persisted** in the database.
  - **Persisted `User.roles[]` (multi-role capable):** Every persisted user MUST include `registered_user` plus zero or more authorized business roles (`investor`, `entrepreneur`, `franchise_brand`, `business_owner`, `event_organiser`) or `admin`. *(See `03-user-roles-and-journeys.md` for full matrix.)*
- **Core Opportunity Categories:**
  1. Franchise Opportunities (`franchise`)
  2. Businesses for Sale (`business_for_sale`)
  3. Joint Ventures (`joint_venture`)
  4. Strategic Partnerships (`strategic_partnership`)
  5. Investment Opportunities (`investment` — **publishing disabled by default until jurisdiction legal approval**)
  6. Exhibitions & Business Events (`events` — modeled in dedicated `events` / `event_registrations` collections and surfaced in unified discovery)

---

## 3. Functional Requirements by Module (A–Q)

### Module A: Public Website and Landing Page

- **Purpose:** Communicate FranchiseDunia's global ecosystem value proposition, inspire trust through a flagship visual experience, and funnel visitors into opportunity discovery or registration.
- **Main Features:**
  - Cinematic hero with 3D interactive globe, glassmorphism floating opportunity cards, and primary/secondary CTAs (`Explore Opportunities`, `List Your Business`).
  - Category navigation strip covering all 6 core categories.
  - Featured opportunities rail (populated from verified/published database listings, never fabricated placeholders).
  - Popular business categories grid, "How FranchiseDunia Works" 3-step/role walkthrough, upcoming exhibitions & events strip, "Why Choose FranchiseDunia" trust pillars, and final CTA banner.
  - Business success stories section **conditionally rendered only when genuine, approved stories exist**.
  - Global legal & investment disclaimer footer, cookie/privacy links, and SEO metadata (OpenGraph, structured JSON-LD).
- **User Roles:** `guest`, all authenticated roles.
- **Required Pages:** `/` (Landing), `/about`, `/pricing`, `/legal/terms`, `/legal/privacy`, `/legal/disclaimer`.
- **Important Business Rules:**
  - Never display fabricated user counts, listing counts, or star ratings.
  - Maintain strict three-way independence between **Admin Verification (`Verified`)**, **MVP Editorial Featuring (`Featured`, admin-curated only)**, and **Phase 5 Paid Promotion (`Sponsored`, deferred)**.
  - Respect `prefers-reduced-motion` and provide mobile-friendly fallback for the 3D scene.
- **Dependencies:** Modules D–J (for live featured listings, categories, and events), Module N (pricing overview).
- **MVP vs. Later Phase:**
  - *MVP:* Hero + 3D globe (with static/reduced-motion fallback), category strip, live featured opportunities/events, how-it-works, why-choose-us, final CTA, legal pages.
  - *Later Phase:* Genuine business success stories CMS module, localized/multi-language landing variants, interactive regional heatmaps.

---

### Module B: Authentication and Onboarding

- **Purpose:** Provide secure account registration, login, session management, email verification, and multi-role onboarding.
- **Main Features:**
  - Email + password registration and sign-in with strong password policies, recording explicit Terms of Service & Privacy Policy acceptance (`acceptedTermsAt`, `acceptedTermsVersion`, `acceptedPrivacyVersion`).
  - Email verification flow (token link) required before connecting or publishing.
  - Password reset / forgot password flow.
  - Multi-role onboarding wizard (users select one or more business intents: Investor, Entrepreneur, Franchise Brand, Business Owner/Seller, Event Organiser; `registered_user` always retained).
  - Organization creation prompt for `franchise_brand`, `business_owner`, and `event_organiser` roles.
  - Short-lived JWT access token + `HttpOnly` rotating refresh cookie session architecture (cookie-based logout succeeds even if the short-lived access token has expired).
- **User Roles:** `guest` (to register/login), all authenticated roles.
- **Required Pages:** `/auth/register`, `/auth/login`, `/auth/verify-email`, `/auth/forgot-password`, `/auth/reset-password`, `/onboarding`.
- **Important Business Rules:**
  - Unverified email accounts cannot send connection requests, initiate messages, or publish listings.
  - Users can hold multiple roles simultaneously (e.g., `investor` + `business_owner`).
  - Account creation defaults to `registered_user` + selected self-service business roles; `admin` role can only be provisioned internally/by existing super-admin operations (never self-assigned).
- **Dependencies:** Core MongoDB `users` & `refresh_tokens`, transactional email service.
- **MVP vs. Later Phase:**
  - *MVP:* Email/password auth, email verification, password reset, multi-role onboarding wizard.
  - *Later Phase:* OAuth2/SSO (Google, LinkedIn sign-in), optional TOTP two-factor authentication (2FA), organization team member invitations.

---

### Module C: User Profiles & Organization Profiles

- **Purpose:** Give individuals and businesses credible, structured identities so counterparties can evaluate relevance before connecting.
- **Main Features:**
  - **Personal Profile:** Display name, headline, bio, country/city, avatar, active business roles, industries of interest, investment budget range (optional/privacy-controlled), LinkedIn/website URL.
  - **Organization Profile:** Company legal/brand name, logo, headquarters country, founding year, industry sectors, description, website, verification badge status, linked published opportunities and events.
  - Profile completeness indicator and privacy visibility toggles (e.g., hide exact net worth/budget publicly, share on connection).
- **User Roles:** All authenticated roles (viewable publicly in limited summary form for organizations; full profile details gated for authenticated users where configured).
- **Required Pages:** `/profile` (own profile settings), `/users/[id]` (public/authenticated member view), `/organizations/[slug]` (organization storefront), `/dashboard/organization`.
- **Important Business Rules:**
  - Public guests see organization storefronts for published listings; personal contact details (email, phone) are never exposed publicly.
  - **MVP Organization Ownership Boundary:** Each organization in MVP has a single `ownerUserId`; only that owner (or `admin`) may edit the organization, submit verification requests, or create/manage its listings and events. Multi-user team memberships are deferred to Phase 5.
  - Organization `verificationStatus` (`Verified`) can only be mutated by Module O (Admin Verification).
- **Dependencies:** Module B (Auth), Module O (Verification), Cloud object storage (avatars/logos).
- **MVP vs. Later Phase:**
  - *MVP:* Individual profile editing, basic organization profile creation, public organization page, profile completeness check.
  - *Later Phase:* Multi-user organization team management, investor accreditation/thesis badges, profile analytics (who viewed my profile).

---

### Module D: Franchise Marketplace

- **Purpose:** Enable franchise brands to showcase expansion opportunities and allow prospective franchisees/investors to compare and inquire.
- **Main Features:**
  - Structured franchise listing fields: brand summary, industry sector, target countries/territories, minimum cash/liquid capital required, total investment range (min–max), franchise fee, ongoing royalty %, contract term, training & support summary, unit economics disclaimer, media gallery, public brochure PDF.
  - Side-by-side comparison view (up to 3–4 franchises).
  - Draft → Pending Review → Published lifecycle, plus separate `Verification` status.
  - Direct "Connect with Brand" / "Request Franchise Info" CTA (auth-gated).
- **User Roles:** `guest` (browse/compare), `registered_user` / `investor` / `entrepreneur` (save & connect), `franchise_brand` (create/edit/publish), `admin` (approve/verify/moderate).
- **Required Pages:** `/opportunities/franchises`, `/opportunities/[slug]`, `/compare`, `/dashboard/listings/new`, `/dashboard/listings/[id]/edit`.
- **Important Business Rules:**
  - **Monetary Precision & Currency Safety:** Financial figures are stored in integer minor units (`*Minor`, e.g., cents/paise) with an explicit ISO 4217 `currency` code (and `royaltyBps` in basis points for percentages). Never compare or sum amounts across different currencies directly; cross-currency filtering requires selecting a currency context.
  - Financial figures must display native currency and a mandatory non-guarantee disclaimer ("Figures provided by brand; independently verify via official disclosure documents").
  - Unverified brands may either publish as `Unverified` after baseline moderation or await full verification depending on Open Decision `OD-01` (`11-open-decisions-and-risks.md`).
- **Dependencies:** Modules B, C, J, K, L, O.
- **MVP vs. Later Phase:**
  - *MVP:* Full CRUD for franchise listings, structured financial fields, gallery, detail page, auth-gated connection CTA, comparison of up to 3 listings.
  - *Later Phase:* Interactive territory availability map, FDD/disclosure document NDA vault, automated franchise-fit scoring.

---

### Module E: Businesses-for-Sale Marketplace

- **Purpose:** Enable business owners and authorized sellers to list operating businesses for acquisition while protecting sensitive operational and financial details.
- **Main Features:**
  - Structured M&A/SME fields: headline (supports confidential/anonymous title, e.g., "Profitable Specialty Roastery in Austin, TX"), industry, country/region, asking price, annual revenue range, EBITDA/cash flow, year established, employee count range, reason for selling, assets included, seller financing availability.
  - **Confidentiality Controls:** Public teaser mode hides exact legal business name, street address, and confidential documents until the seller approves a connection/NDA request.
  - Private supporting documents (tax summaries, P&L, lease overview) accessible only via secure signed URLs after owner grant.
- **User Roles:** `guest` (browse teaser), `investor` / `entrepreneur` (save, connect, request confidential access), `business_owner` (create, manage, grant access), `admin`.
- **Required Pages:** `/opportunities/businesses-for-sale`, `/opportunities/[slug]`, `/dashboard/listings/new`, `/dashboard/listings/[id]/edit`.
- **Important Business Rules:**
  - Sellers must attest they have legal authority to sell or represent the business.
  - Confidential documents uploaded for verification or buyer diligence must never be placed in public CDN buckets.
- **Dependencies:** Modules B, C, J, K, L, O, secure private object storage.
- **MVP vs. Later Phase:**
  - *MVP:* Teaser listing CRUD, financial fields, confidentiality toggle, auth-gated buyer inquiry, private admin-verification docs.
  - *Later Phase:* Digital click-wrap NDA workflow inside connection threads, virtual data room (VDR) per deal, valuation range estimator.

---

### Module F: Joint Ventures (JVs)

- **Purpose:** Connect complementary businesses or founders seeking shared-equity projects, market-entry JVs, or co-development ventures.
- **Main Features:**
  - Structured JV fields: venture objective, proposed structure (equity split range, licensing + JV, SPV), what the proposer brings (IP, distribution, land, capital, operations), what partner is sought, target capital commitment, target geography, expected timeline.
  - Partner matching criteria tags and inquiry prompt.
- **User Roles:** `guest` (browse), `entrepreneur` / `investor` / `business_owner` / `franchise_brand` (create/edit/connect), `admin`.
- **Required Pages:** `/opportunities/joint-ventures`, `/opportunities/[slug]`, `/dashboard/listings/new`.
- **Important Business Rules:**
  - Must clearly state that FranchiseDunia does not structure, underwrite, or provide legal/tax advice on JV agreements.
- **Dependencies:** Modules B, C, J, K, L, O.
- **MVP vs. Later Phase:**
  - *MVP:* Structured JV listing schema, search/filter by contribution sought and geography, authenticated connection flow.
  - *Later Phase:* Multi-party JV workspace rooms, milestone checklists, partner capability matching alerts.

---

### Module G: Strategic Partnerships

- **Purpose:** Facilitate non-acquisition commercial alliances (distribution agreements, master licensing, supply chain partners, co-branding, technology integration).
- **Main Features:**
  - Structured partnership fields: partnership type (distribution, supplier, co-marketing, master licensee, tech/channel), mutual value proposition, target regions, partner eligibility criteria, duration/exclusivity preferences.
- **User Roles:** `guest` (browse), `franchise_brand` / `business_owner` / `entrepreneur` (create/connect), `admin`.
- **Required Pages:** `/opportunities/partnerships`, `/opportunities/[slug]`, `/dashboard/listings/new`.
- **Important Business Rules:**
  - Distinct from employment/job postings or generic spam ads; moderation rules reject pure B2C promotional ads.
- **Dependencies:** Modules B, C, J, K, L, O.
- **MVP vs. Later Phase:**
  - *MVP:* Strategic partnership listing creation, category filters, authenticated connection requests.
  - *Later Phase:* RFP / Partner Call workflows where brands invite proposals with structured submission forms.

---

### Module H: Investment Opportunities

- **Purpose:** Allow businesses, projects, and founders in legally cleared jurisdictions to present informational capital/investment opportunities to registered investors, subject to strict jurisdiction gating, admin moderation, and compliance disclaimers.
- **Main Features:**
  - Structured investment fields: funding stage (seed, growth, expansion, real-estate-backed, franchise roll-up), instrument type (equity, convertible, revenue share, debt—informational only), target raise range (`targetRaiseMinor`), minimum ticket size (`minTicketMinor`) + `currency`, use of funds summary, traction highlights, jurisdiction (`country`).
  - Configurable **Admin-Controlled Jurisdiction Allowlist (`investment_jurisdictions`)**: **disabled by default (`isPublishingEnabled: false`)** for all countries until qualified legal approval (`legalApprovalRef`, `legalApprovedAt`) is documented and enabled by an administrator.
  - Prominent jurisdictional & financial risk banner on all investment listings.
- **User Roles:** `guest` (browse public summary in enabled jurisdictions), `investor` (connect, filter by ticket size/stage), `entrepreneur` / `business_owner` / `franchise_brand` (create only when jurisdiction is enabled), `admin` (moderate + manage jurisdiction allowlist).
- **Required Pages:** `/opportunities/investments`, `/opportunities/[slug]`, `/dashboard/listings/new`, `/admin/investment-jurisdictions`.
- **Important Business Rules:**
  - **Disabled by Default & Jurisdiction Allowlist Gate:** No `investment` listing may be published in an unapproved jurisdiction. Server rejects creation/submission/publication for any country where `isPublishingEnabled !== true` or documented legal approval is missing.
  - **Admin-Only Governance, Evidence Retention & Anti-Self-Certification:** Only authorized `admin` users may enable or disable a jurisdiction; enabling requires retaining independent legal counsel approval evidence (`legalApprovalRef`, `approvedByLegalCounsel`, `legalCounselEmail`, `legalApprovalDocStorageKey`, `legalApprovedAt`), **the enabling administrator cannot self-certify legal approval**, and every change writes an immutable `admin_activity_logs` record.
  - **Mandatory Pre-Publish Moderation:** Every investment listing MUST pass `pending_review` → administrator approval before becoming `published`.
  - **Strict Non-Authorisation / Non-Solicitation Rule:** FranchiseDunia does NOT claim legal authorization to facilitate investments and is NOT a registered broker-dealer, investment advisor, crowdfunding portal, or escrow agent. No in-platform investment transactions, escrow, or securities settlement occur.
- **Dependencies:** Modules B, C, J, K, L, O, P, `investment_jurisdictions`, Security/Compliance (Doc 09).
- **MVP vs. Later Phase:**
  - *MVP:* Jurisdiction allowlist architecture (`disabled` by default until legal approval), mandatory pre-publish admin moderation, prominent risk disclaimers, and authenticated founder-investor connection requests (live only in legally cleared jurisdictions).
  - *Later Phase:* Investor self-certification workflows per approved jurisdiction, watermarked pitch deck viewer, expanded country onboarding as legal clearances complete.

---

### Module I: Events and Exhibitions

- **Purpose:** Provide a dedicated B2B marketplace for franchise expos, investor summits, trade exhibitions, webinars, and networking conferences.
- **Main Features:**
  - Event creation by authorized `event_organiser` (or `admin`): title, event format (`in_person`, `virtual`, `hybrid`), start/end datetime with IANA timezone, venue address / virtual meeting link (`virtualJoinUrl`, revealed only to confirmed registrants, organiser, or admin), banner image (`public_media`), agenda/speakers, capacity limit.
  - **MVP Ticketing Scope (`ticketingType`):**
    - `free_rsvp`: Native free event registration and RSVP inside FranchiseDunia.
    - `external_paid`: Paid or third-party-ticketed events link out via `externalRegistrationUrl` to the organiser's external ticketing platform. **No native paid ticket checkout, payment splitting, or organiser payouts exist in MVP.**
  - **Exhibitor / Participating Brand Linking:** Link FranchiseDunia Organizations to an event as exhibitors.
  - **Attendee Registration (Free RSVP):** Authenticated, email-verified users register/RSVP with explicit profile-sharing consent (`shareProfileWithOrganiser`), receive confirmation + `.ics` calendar download + `passCode`, and view upcoming registrations in dashboard.
  - Organiser attendee management view (only shows full profile details for registrants where `shareProfileWithOrganiser === true`).
- **User Roles:** `guest` (browse public info), `registered_user` & all business roles (register/RSVP for `free_rsvp` events), `event_organiser` (create/manage events & consented attendees), `admin`.
- **Required Pages:** `/events`, `/events/[slug]`, `/dashboard/events`, `/dashboard/events/new`, `/dashboard/events/[id]/attendees`.
- **Important Business Rules:**
  - Guests must sign in (and verify email) to register for an event.
  - Native RSVP endpoint rejects `external_paid` events (`400 EXTERNAL_REGISTRATION_REQUIRED`); users follow `externalRegistrationUrl` safely (`rel="noopener noreferrer"`).
  - Event capacity cannot be overbooked once `registeredCount >= capacity` (atomic MongoDB check).
  - Virtual event join URLs (`virtualJoinUrl`) are strictly hidden from public APIs and exposed only to confirmed registrants, the event organiser, and admins.
- **Dependencies:** Modules B, C, J, K, M.
- **MVP vs. Later Phase:**
  - *MVP:* Free native B2B event & expo RSVPs + external registration URL support for paid events, timezone-aware dates, `.ics` export, privacy-consented attendee list, linked exhibiting brands.
  - *Later Phase:* Native paid event ticket checkout, organiser payouts/connect architecture, QR check-in scanner, virtual booth chatrooms, post-event attendee networking directory.

---

### Module J: Search, Filters and Discovery

- **Purpose:** Power fast, relevant, multi-category discovery across all opportunities and events globally.
- **Main Features:**
  - Global search bar (keyword matching across title, summary, industry, brand, country/city).
  - Unified `/opportunities` explorer with tabs/facets for Opportunity Type, Industry/Category, Country/Region, Investment/Price Range (min–max), `Verified Only` toggle, and Sort (`Newest`, `Relevant`, `Investment Low-High`, `Featured`).
  - Dedicated `/events` filter bar (Format, Date range, Country/Online, Industry).
  - URL-synchronized filter state (shareable, SEO-crawlable URLs).
- **User Roles:** `guest`, all authenticated roles.
- **Required Pages:** `/opportunities`, `/opportunities/[category]`, `/events`, `/search`.
- **Important Business Rules:**
  - Only `status: "published"` listings (and for `investment`, only in enabled jurisdictions) appear in public search results.
  - **Monetary Filtering Safety:** Financial range filters (`minFinancialMinor` / `maxFinancialMinor`) MUST be paired with an explicit `currency` parameter; the engine never compares raw amounts across different currencies as equivalent.
  - **Editorial vs. Paid Promotion vs. Verification:** In MVP, admin-curated `editorialFeatured` items carry a `Featured` tag; future Phase 5 `paidPromotion` items carry a `Sponsored` tag. Neither tag ever grants or implies `Verified` status.
- **Dependencies:** Modules D–I, MongoDB compound & text indexes.
- **MVP vs. Later Phase:**
  - *MVP:* MongoDB Atlas Search / compound indexed query filtering, URL-synced facet filters, pagination, saved search params via URL.
  - *Later Phase:* Saved search email/in-app alerts, personalized recommendation engine ("Opportunities matching your profile"), interactive map/globe discovery view.

---

### Module K: Saved Opportunities

- **Purpose:** Allow authenticated users to bookmark opportunities and events for comparison and follow-up.
- **Main Features:**
  - One-click Save/Unsave toggle on opportunity cards, detail pages, and event pages.
  - Organized "Saved" workspace partitioned by Opportunities and Events, with personal private notes (Later Phase) and status indicators (e.g., if a saved listing was closed or paused).
- **User Roles:** All authenticated roles (`registered_user` and above).
- **Required Pages:** `/dashboard/saved`.
- **Important Business Rules:**
  - Clicking "Save" as a `guest` redirects to `/auth/login?redirect=...` (with intent preserved).
  - If a saved listing is archived/removed by admin, show a graceful "Listing no longer active" badge rather than crashing.
- **Dependencies:** Modules B, D–I.
- **MVP vs. Later Phase:**
  - *MVP:* Save/unsave opportunities and events, dedicated `/dashboard/saved` list with category filtering.
  - *Later Phase:* Custom folders/shortlists, private deal notes, price/status change alerts on saved items.

---

### Module L: Messaging and Connection Requests

- **Purpose:** Enable structured, spam-resistant, authenticated communication between interested parties and opportunity owners/brands.
- **Main Features:**
  - **Connection Request Gate:** Before free-form chat begins, an authenticated user sends a structured Connection Request (selecting role context, optional investment budget/intent, and an introductory message) to the listing owner or member.
  - Recipient can **Accept** (opens persistent 1:1 `Conversation`) or **Decline** (with optional polite template, preventing repeat spam for a cooldown period).
  - **Inbox & Conversation Thread:** Real-time/near-real-time messaging inbox, read receipts (`readAt`), attachment support (PDF/images in later phase or restricted safe formats), and quick-link header showing the referenced Opportunity/Event.
- **User Roles:** All authenticated roles (with verified email).
- **Required Pages:** `/dashboard/messages`, `/dashboard/connections`.
- **Important Business Rules:**
  - Guests cannot access messaging or submit inquiries.
  - Rate limits & monthly connection request quotas apply based on subscription tier (e.g., Free tier gets a bounded monthly allowance; Paid tiers unlock higher/unlimited allowances).
  - Users can block or report abusive senders directly inside a conversation thread.
- **Dependencies:** Modules B, C, D–I, M, N, Q.
- **MVP vs. Later Phase:**
  - *MVP:* Structured connection requests, Accept/Decline workflow, 1:1 text messaging inbox (REST + polling/SSE or WebSocket upgrade), block/report user, tier-based monthly request limits.
  - *Later Phase:* Real-time WebSocket typing/presence, safe document attachments inside threads, meeting scheduling slots, CRM webhook export for Franchise Brands.

---

### Module M: Notifications

- **Purpose:** Keep users informed about high-intent activity (connection requests, messages, listing approvals, verification outcomes, event reminders, subscription events).
- **Main Features:**
  - In-app notification bell with unread counter and dropdown feed.
  - Notification preferences (toggle email vs. in-app per category).
  - Transactional email notifications for critical actions (email verification, connection request received/accepted, listing approved/rejected, verification status changed, event RSVP confirmation).
- **User Roles:** All authenticated roles.
- **Required Pages:** `/dashboard/notifications`, `/dashboard/settings/notifications`.
- **Important Business Rules:**
  - Security/compliance emails (password reset, account suspension, billing receipts) cannot be opted out of.
- **Dependencies:** Modules B, L, I, N, O, Q, email delivery provider.
- **MVP vs. Later Phase:**
  - *MVP:* In-app notification center, unread badge, mark-as-read / mark-all-read, transactional emails for core events.
  - *Later Phase:* Weekly digest emails, saved-search match alerts, push notifications.

---

### Module N: Subscription and Payment Management

- **Purpose:** Implement FranchiseDunia's confirmed Freemium + Paid Subscription revenue model cleanly and transparently through a configurable payment-provider abstraction.
- **Main Features:**
  - Clear public Pricing page comparing Free vs. Paid plans (exact pricing, tier names, and quotas pending founder approval in `OD-04` in Doc 11).
  - **Configurable Payment Provider Abstraction (`PaymentProvider`):** Hosted checkout, customer billing portal, and signed webhook processing decoupled behind an internal adapter interface. **Stripe is evaluated as a candidate provider**, alongside alternatives; live payment gateway integration remains deferred until **OD-08** is approved. Until `OD-08` is approved and a provider is configured, checkout and portal endpoints strictly return `503 BILLING_PROVIDER_NOT_CONFIGURED` (never fake/mock payment success).
  - **Free-Plan Independence:** Free-tier entitlements, usage meters, and quota enforcement operate completely independently of paid billing provider configuration.
  - Subscription status dashboard: current plan, billing cycle, renewal date, usage meters (active listings count, monthly connection requests used), historical subscription & invoice records, upgrade/downgrade/cancel controls.
  - Webhook synchronization updating MongoDB `subscriptions` (retaining historical `canceled`/`expired`/`replaced` records while enforcing a single active subscription per user via partial unique index) and `payments` reliably with idempotency.
- **User Roles:** `guest` (view pricing), all authenticated roles (subscribe/manage), `admin` (view billing/audit).
- **Required Pages:** `/pricing`, `/dashboard/billing`, `/dashboard/billing/success`, `/dashboard/billing/cancel`.
- **Important Business Rules:**
  - **Verification & Curation Independence:** Paying for a subscription NEVER grants `Verified` status or `editorialFeatured` curation.
  - Downgrading or canceling a subscription preserves user account access (reverts to Free tier limits at period end; excess active listings beyond Free quota are gracefully paused rather than deleted).
  - All payment webhooks must verify cryptographic signatures and enforce idempotency keys (`providerEventId`).
- **Dependencies:** Module B, Module C, Configurable `PaymentProvider` (pending `OD-08`), Modules D–I & L (quota enforcement).
- **MVP vs. Later Phase:**
  - *MVP (post `OD-04` / `OD-08` approval):* Free tier + core Paid tiers via single selected PaymentProvider hosted Checkout + Billing Portal, webhook-synced entitlements, historical subscription log, quota enforcement.
  - *Later Phase:* Annual/regional multi-currency pricing, Phase 5 `Sponsored` listing boosts (strictly separate from `editorialFeatured` and `Verified`), promo codes, organization seat-based billing.

---

### Module O: Business Verification

- **Purpose:** Implement FranchiseDunia's core trust differentiator: administrator-approved verification for organizations and business listings.
- **Main Features:**
  - **Verification Submission Form:** Organization/listing owner submits legal entity details (registered company name, registration/tax ID, country of incorporation, official domain email or website proof, authority declaration, and supporting documents uploaded to private storage).
  - **Status Machine:** `unverified` → `pending` → `verified` | `rejected` | `resubmission_required` | `revoked` (matching `VerificationRequest.status`: `pending` → `verified` | `rejected` | `resubmission_required` | `revoked`).
  - **Admin Review Queue:** Dedicated review workspace displaying submitted metadata, secure time-limited links (`60s` signed URLs) to private `verification_doc` files, verification checklist, approval/rejection reason notes, and audit logging.
  - **Public Trust Display:** `Verified` badge with tooltip explaining what verification checks (document & entity review completed by FranchiseDunia admin on `[date]`) plus clear disclaimer that verification is **not** a financial guarantee or endorsement.
- **User Roles:** `franchise_brand`, `business_owner`, `event_organiser`, `entrepreneur` (submit), `admin` (review/approve/reject/revoke).
- **Required Pages:** `/dashboard/verification`, `/admin/verifications`, `/admin/verifications/[id]`.
- **Important Business Rules:**
  - Only `admin` users can transition a verification request to `verified` or `revoked`.
  - Verification documents are strictly private (`owner` + `admin` only, via short-lived signed URLs) and never publicly downloadable.
  - Editing core legal identity fields on a verified organization triggers re-verification review.
- **Dependencies:** Modules B, C, D–I, P, Private Cloud Storage.
- **MVP vs. Later Phase:**
  - *MVP:* Manual admin document verification queue for Organizations and Listings, status badges, email notifications, immutable `admin_activity_logs`.
  - *Later Phase:* Periodic annual re-verification reminders, automated domain/registry lookup hints for admins, KYC/KYB provider integration (e.g., Stripe Identity / Persona) as an assist layer before final admin sign-off.

---

### Module P: Admin Dashboard

- **Purpose:** Provide FranchiseDunia administrators with operational visibility, moderation controls, verification queues, category governance, and auditability.
- **Main Features:**
  - Operational overview (pending verifications count, pending listing reviews count, open abuse reports count, recent admin actions).
  - User management (search users, view roles, suspend/unsuspend accounts, view user activity — never mutate passwords directly).
  - Listing & Event moderation queue (approve, request changes, reject, unpublish, archive) + editorial featuring curation (`editorialFeatured`, strictly non-paid in MVP).
  - Investment Jurisdiction Allowlist manager (`/admin/investment-jurisdictions`, requiring documented legal approval reference before enabling any country).
  - Category & taxonomy manager (`opportunity_categories`).
  - Immutable Admin Activity Log viewer (`admin_activity_logs`).
- **User Roles:** `admin` only.
- **Required Pages:** `/admin`, `/admin/verifications`, `/admin/listings`, `/admin/events`, `/admin/investment-jurisdictions`, `/admin/users`, `/admin/reports`, `/admin/categories`, `/admin/audit-logs`.
- **Important Business Rules:**
  - Every state-changing admin action must record `adminId`, `action`, `targetType`, `targetId`, `reason`, and timestamp in `admin_activity_logs`.
  - Admin routes must enforce server-side RBAC on every API request and audit-log sensitive reads (e.g., viewing private verification documents).
- **Dependencies:** All Modules.
- **MVP vs. Later Phase:**
  - *MVP:* Core admin overview, verification queue, listing/event approval queue, user suspension, report resolution, audit log viewer.
  - *Later Phase:* Multi-tier admin sub-roles (Moderator vs. Super-Admin), SLA queue alerts, revenue & cohort analytics dashboard.

---

### Module Q: Reporting and Moderation

- **Purpose:** Protect ecosystem integrity by letting users flag suspicious listings, scam inquiries, impersonation, or inappropriate content for admin action.
- **Main Features:**
  - "Report" trigger on opportunity detail pages, event pages, user/organization profiles, and inside message threads.
  - Structured report categories (`scam_or_fraud`, `misleading_financials`, `impersonation`, `spam_or_solicitation`, `inappropriate_content`, `other`) + free-text details.
  - Moderation queue with statuses (`open`, `under_review`, `resolved_action_taken`, `dismissed`), linked entity snapshot, and one-click actions (warn, unpublish listing, revoke verification, suspend user).
- **User Roles:** All authenticated roles (can submit reports; `guest` contact/abuse reporting routed via a rate-limited abuse form or login prompt — recommended: authenticated for in-app entities + public legal/abuse email), `admin` (investigate & resolve).
- **Required Pages:** Report modal (embedded across detail/chat pages), `/admin/reports`.
- **Important Business Rules:**
  - Duplicate open reports by the same user against the same entity are prevented/merged.
  - Reporters receive status notification upon resolution without exposing confidential internal investigation notes.
- **Dependencies:** Modules B, D–I, L, M, P.
- **MVP vs. Later Phase:**
  - *MVP:* Report modal on listings, profiles, events, and messages; admin moderation queue with suspend/unpublish actions and audit logs.
  - *Later Phase:* Automated keyword/spam heuristics flagging suspicious listings into priority review, strike-counter policies.

---

## 4. MVP vs. Later-Phase Summary Matrix

| Phase Scope | Modules & Capabilities Included |
| :--- | :--- |
| **MVP (Controlled Initial Launch)** | **A** (Landing + 3D globe w/ fallback + editorial featured rail), **B** (Email auth + terms versioning + multi-role onboarding), **C** (Single-owner User & Org profiles), **D–G** (Structured CRUD & detail pages with integer minor-unit currency fields + 4-item franchise comparison), **H** (Jurisdiction-gated investments, disabled by default until legal clearance), **I** (Free native B2B RSVPs + external URL for paid events), **J** (Currency-safe search & facet filters), **K** (Saved items), **L** (Connection requests + 1:1 messaging + tier quotas), **M** (In-app & email notifications), **N** (Configurable `PaymentProvider` subscriptions — integration executed post-`OD-08` approval), **O** (Admin verification queue + private `verification_doc` storage), **P** (Admin dashboard + editorial curation + jurisdiction allowlist + audit logs), **Q** (User reporting & moderation). |
| **Post-MVP / Growth Phases** | Genuine success stories CMS, Phase 5 Paid `Sponsored` placement (strictly separate from editorial featured & verification), OAuth/SSO & 2FA, virtual data rooms & click-wrap NDAs, interactive territory maps, native paid event ticketing & organiser payouts, saved search alerts, AI-assisted matching, multi-user org teams, KYC/KYB assist integrations, multi-language localization. |
