# 03 — User Roles, Permissions & User Journeys: FranchiseDunia

**Document Status:** Phase 0 Draft  
**Last Updated:** 2026-12-05  
**Scope:** Multi-role RBAC permission matrix across all 8 roles, authorization rules (Auth / Email Verification / Admin Verification / Admin Approval), and 8 end-to-end user journeys with Mermaid flowcharts.

---

## 1. Multi-Role Identity Model

A single person on FranchiseDunia often wears multiple hats over time (for example, an `investor` who is also a `business_owner` exiting an existing company, or a `franchise_brand` who is also an `event_organiser` hosting discovery webinars).

### Design Principle: Visitor vs. Persisted Additive Roles (`User.roles[]`)
- **`guest` is NOT a persisted database role.** It represents an unauthenticated visitor browsing public routes.
- Every persisted user account MUST store `registered_user` as its baseline role in `User.roles[]`, plus zero or more authorized business roles:
  - `investor`
  - `entrepreneur`
  - `franchise_brand`
  - `business_owner`
  - `event_organiser`
- `admin` is strictly an internally provisioned privileged role (never self-selectable during registration or profile edits).
- **MVP Organization Ownership Boundary:** Each `Organization` has a single `ownerUserId`. Only that owner (or an `admin`) may manage the organization, its verification requests, or its listings/events. Multi-user team memberships are deferred to Phase 5.
- **Effective Permissions = Union of all assigned roles**, gated by:
  1. **Authentication (`Auth`):** User has a valid session.
  2. **Email Verification (`EmailVer`):** User has confirmed email ownership (required before connecting, messaging, RSVP, or publishing).
  3. **Ownership (`Owner`):** User owns the resource or owns the parent Organization (`ownerUserId`).
  4. **Admin Moderation Approval (`ModAppr`):** Listing/Event passes baseline moderation review where applicable.
  5. **Admin Verification (`BizVer`):** Organization/Listing has received administrator-approved `Verified` status (strictly independent of editorial featuring and paid promotion).
  6. **Jurisdiction Allowlist (`JurAllow`):** Required for `investment` listings (`investment_jurisdictions.isPublishingEnabled === true` with legal sign-off).
  7. **Subscription Entitlement (`SubQuota`):** Action fits within the user's active plan quota.

---

## 2. Role & Permission Matrix

**Legend:**
- `Public` = No login required
- `Auth` = Logged-in user required
- `Auth+EV` = Logged-in + verified email
- `Owner` = Resource/Organization owner only
- `Sub` = Subject to subscription tier limits
- `AdminAppr` = Requires administrator review/approval
- `—` = Not permitted

### 2.1 Detailed Action Matrix Across All 8 Roles

| Capability / Action | Guest | Registered User (Base) | Investor | Entrepreneur | Franchise Brand | Business Owner / Seller | Event Organiser | Administrator |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **VIEW: Public opportunities (teasers) & events** | Public | Public | Public | Public | Public | Public | Public | Public |
| **VIEW: Organization storefront & public badges** | Public | Public | Public | Public | Public | Public | Public | Public |
| **VIEW: Full member profile / private event join link** | — | Auth (if registrant/connected) | Auth | Auth | Auth | Auth | Auth (own event registrants) | Auth (Admin) |
| **VIEW: Confidential business-for-sale docs** | — | — | Owner-granted | Owner-granted | — | Owner (own) | — | Admin (audit-logged) |
| **VIEW: Private verification documents** | — | — | — | Owner (own) | Owner (own) | Owner (own) | Owner (own) | Admin (audit-logged) |
| **CREATE: Personal & Organization profile** | — | Auth (personal) | Auth | Auth | Auth (org) | Auth (org) | Auth (org) | Admin (audit view) |
| **CREATE: Franchise listing** | — | — | — | — | Auth+EV + Sub | — | — | Admin (assist/override) |
| **CREATE: Business-for-sale listing** | — | — | — | — | — | Auth+EV + Sub | — | Admin (assist/override) |
| **CREATE: Joint Venture / Strategic Partnership** | — | — | Auth+EV + Sub | Auth+EV + Sub | Auth+EV + Sub | Auth+EV + Sub | — | Admin |
| **CREATE: Investment opportunity** | — | — | — | Auth+EV + Sub + JurAllow | Auth+EV + Sub + JurAllow | Auth+EV + Sub + JurAllow | — | Admin |
| **CREATE: Exhibition / Business Event** | — | — | — | — | Auth+EV (if also `event_organiser`) | — | Auth+EV + Sub | Admin |
| **EDIT: Own drafts, profiles, & published listings** | — | Owner (profile) | Owner | Owner | Owner | Owner | Owner | Admin (moderate/edit status) |
| **PUBLISH: Listings to public marketplace** | — | — | Owner + AdminAppr* | Owner + AdminAppr* | Owner + AdminAppr* | Owner + AdminAppr* | Owner + AdminAppr* | Admin approves publish |
| **PUBLISH: Verified badge on Org/Listing** | — | — | — | — | **AdminAppr only** | **AdminAppr only** | **AdminAppr only** | **Admin grants/revokes** |
| **CURATE: Editorial `Featured` placement (MVP)** | — | — | — | — | — | — | — | **Admin only (non-paid)** |
| **MANAGE: Investment Jurisdiction Allowlist** | — | — | — | — | — | — | — | **Admin only (w/ Legal Ref)** |
| **CONNECT WITH: Send connection request / message** | — | Auth+EV + Sub | Auth+EV + Sub | Auth+EV + Sub | Auth+EV + Sub | Auth+EV + Sub | Auth+EV + Sub | Admin (official notices) |
| **CONNECT WITH: Register / RSVP (`free_rsvp` Events)** | — | Auth+EV | Auth+EV | Auth+EV | Auth+EV | Auth+EV | Auth+EV | Admin |
| **SAVE: Bookmark opportunities & events** | — | Auth | Auth | Auth | Auth | Auth | Auth | Auth |
| **REPORT: Flag listing, event, org, or message** | — (redirect/abuse email) | Auth+EV | Auth+EV | Auth+EV | Auth+EV | Auth+EV | Auth+EV | Admin (triage/resolve) |
| **MANAGE: Own listings, inquiries, saved items, billing** | — | Owner | Owner | Owner | Owner | Owner | Owner + Attendees | Admin (platform-wide) |
| **MANAGE: Verification queue, users, reports, categories** | — | — | — | — | — | — | — | **Admin only** |

*\*Note on Publishing:* Investment opportunities (`investment`) always require pre-publish `AdminAppr` for compliance screening. Baseline moderation vs. post-publish review for other categories is tracked in `11-open-decisions-and-risks.md`, with **pre-publish lightweight moderation + separate `Verified` badge approval** recommended.

---

### 2.2 Gate Summary by Trust & Access Level

| Gate Type | Triggered Actions |
| :--- | :--- |
| **No Gate (Public)** | Browse landing page, search/filter opportunities and events, view public opportunity details, compare franchises, view pricing page. |
| **Authentication (`Auth`)** | Access `/dashboard/*`, edit personal profile, save/bookmark listings, initiate subscription checkout (post `OD-08`), view full member profiles. |
| **Authentication + Email Verification (`Auth+EV`)** | Send connection requests, reply in messages, RSVP to `free_rsvp` events, create/submit opportunities or events, presigned file uploads, submit reports, submit verification requests. |
| **Administrator Approval (`AdminAppr` / `BizVer`)** | Transition listing/org/event to `Verified` status; publish high-risk `investment` listings (in legally enabled jurisdictions only); curate editorial `Featured` listings; manage `investment_jurisdictions`; resolve moderation reports; suspend/unsuspend users; mutate category taxonomy. |

---

## 3. Detailed User Journeys

Each journey below defines: **Starting Point**, **Steps**, **Screens Involved**, **User Decisions**, **Success State**, **Error / Empty States**, and a **Mermaid Flowchart**.

---

### Journey 1: A Guest Discovering a Franchise Opportunity

- **Actor:** `guest` (unauthenticated visitor)
- **Starting Point:** Organic search or direct visit to the Landing Page (`/`).
- **Screens Involved:** `/` (Landing Page), `/opportunities` or `/opportunities/franchises`, `/compare`, `/opportunities/[slug]`, `/auth/register` (optional conversion).
- **Steps:**
  1. Guest lands on `/` and sees the hero section, category strip, and featured opportunities.
  2. Guest clicks **"Explore Opportunities"** or the **"Franchises"** category pill.
  3. On `/opportunities/franchises`, guest applies filters: Country (`India` or `United Kingdom`), Industry (`Food & Beverage`), Investment Range (`$50K–$150K`), and toggles `Verified Only`.
  4. Guest clicks **Compare** on 2–3 franchise cards and visits `/compare` to inspect franchise fee, royalty %, and minimum liquid capital side-by-side.
  5. Guest opens a specific franchise detail page (`/opportunities/[slug]`) to read brand overview, territories, and non-guarantee financial disclaimer.
  6. Guest clicks **"Save"** or **"Connect with Brand"**; system presents a clean auth prompt redirecting to `/auth/register?redirect=/opportunities/[slug]&intent=connect`.
- **User Decisions:**
  - Filter by `Verified Only` vs. all published listings.
  - Compare multiple brands vs. inspect one brand directly.
  - Register to connect/save vs. continue anonymous browsing.
- **Success State:** Guest finds relevant, comparable franchise listings and either bookmarks/connects after registering or leaves informed.
- **Error & Empty States:**
  - *Zero filter matches:* Show friendly empty state ("No franchises match those exact filters"), active filter chips to remove individually, and a **"Reset Filters"** button plus broader category suggestions.
  - *Stale/archived URL:* Show `404` / "Opportunity no longer active" page with link back to `/opportunities/franchises`.

```mermaid
flowchart TD
    A["Landing Page (/)"] --> B["Click 'Explore Opportunities' or 'Franchises'"]
    B --> C["Franchise Marketplace (/opportunities/franchises)"]
    C --> D["Apply Filters (Country, Industry, Investment, Verified Only)"]
    D --> E{"Results Found?"}
    E -- No --> F["Empty State + Reset Filters CTA"]
    F --> D
    E -- Yes --> G{"Compare Multiple?"}
    G -- Yes --> H["Select 2-3 Cards -> Compare View (/compare)"]
    H --> I["Open Franchise Detail (/opportunities/[slug])"]
    G -- No --> I
    I --> J{"Click 'Save' or 'Connect with Brand'?"}
    J -- Browse More --> C
    J -- Connect/Save --> K["Auth Gate Modal -> Redirect to /auth/register"]
```

---

### Journey 2: An Investor Registering and Contacting a Brand

- **Actor:** `guest` → `registered_user` + `investor`
- **Starting Point:** Clicking **"Connect with Brand"** on `/opportunities/[slug]` or **"Get Started"** on `/`.
- **Screens Involved:** `/auth/register`, `/auth/verify-email`, `/onboarding`, `/opportunities/[slug]`, Connection Request Modal, `/dashboard/messages`.
- **Steps:**
  1. User completes registration form (Name, Email, Password, explicit Terms of Service & Privacy Policy acceptance recorded with timestamp and policy version).
  2. System sends verification email and holds user in `emailVerified: false` notice state.
  3. User clicks verification link in inbox → `/auth/verify-email` confirms email and redirects to `/onboarding`.
  4. In `/onboarding`, user selects role `Investor` (and optionally `Entrepreneur`), enters target industries, region, and optional budget range.
  5. User returns automatically (via `redirect` param) to `/opportunities/[slug]` and clicks **"Connect with Brand"**.
  6. Connection Request Modal opens: user confirms intent, selects role context (`Investor`), adds an introductory message, and submits.
  7. System checks quota (`SubQuota`), creates a `Connection` (`status: pending`), creates an in-app + email `Notification` for the Franchise Brand, and shows confirmation.
  8. When the Brand accepts, a `Conversation` opens in `/dashboard/messages` where both parties exchange messages.
- **User Decisions:**
  - Single vs. multiple role selection in onboarding.
  - Which introductory details/budget to disclose in the connection request.
- **Success State:** Account verified, onboarding complete, connection request delivered, and conversation unlocked upon brand acceptance.
- **Error & Empty States:**
  - *Duplicate email:* Inline validation error with link to `/auth/login` or password reset.
  - *Expired verification link:* Clear screen with **"Resend Verification Email"** button (rate-limited).
  - *Quota reached (Free tier):* Polite modal explaining monthly connection limit reached, with CTA to `/pricing` to upgrade.
  - *Already requested:* Disable duplicate send; show `"Connection Pending — View Status"` linking to `/dashboard/connections`.

```mermaid
flowchart TD
    A["Click 'Connect with Brand' as Guest"] --> B["Register (/auth/register)"]
    B --> C["Verify Email (/auth/verify-email)"]
    C --> D{"Token Valid?"}
    D -- Expired/Invalid --> E["Resend Verification Email"]
    E --> C
    D -- Valid --> F["Onboarding Wizard (/onboarding) - Select 'Investor'"]
    F --> G["Redirect Back to /opportunities/[slug]"]
    G --> H["Click 'Connect with Brand' -> Connection Modal"]
    H --> I{"Within Monthly Quota?"}
    I -- No --> J["Quota Reached Prompt -> /pricing"]
    I -- Yes --> K["Submit Connection Request (status: pending)"]
    K --> L["Brand Notified -> Accepts Request"]
    L --> M["1:1 Conversation Active (/dashboard/messages)"]
```

---

### Journey 3: A Business Owner Listing a Business for Sale

- **Actor:** `business_owner` (authenticated, email-verified)
- **Starting Point:** Clicking **"List Your Business"** on `/` or **"New Listing"** in `/dashboard`.
- **Screens Involved:** `/dashboard/organization`, `/dashboard/listings/new`, `/dashboard/verification`, `/dashboard/listings`.
- **Steps:**
  1. Owner ensures their `Organization` profile exists (`/dashboard/organization`).
  2. Owner navigates to `/dashboard/listings/new` and selects category **"Business for Sale"**.
  3. Owner completes multi-step form:
     - *Step 1 (Overview & Confidentiality):* Public headline (supports anonymous teaser title), industry, country/city, toggle `confidentialMode: true/false`.
     - *Step 2 (Financials & Operations):* Asking price + currency, annual revenue range, EBITDA/cash flow, year founded, employee range, reason for selling, assets included.
     - *Step 3 (Media & Private Docs):* Public gallery photos + optional private verification/diligence documents (uploaded via signed URL to private storage).
     - *Step 4 (Attestation & Submit):* Confirm legal authority to sell and non-guarantee accuracy terms.
  4. Owner saves as **Draft** or clicks **Submit for Review**.
  5. Optional parallel step: Owner submits organization/listing for **Admin Verification** (`/dashboard/verification`) to earn the `Verified` badge.
- **User Decisions:**
  - Public identity vs. Confidential teaser mode.
  - Save as Draft vs. Submit for moderation review.
  - Whether to also apply for `Verified` badge via document upload.
- **Success State:** Listing stored in `pending_review` (or `published` once approved), visible in `/dashboard/listings` with clear status pills (`Moderation: Approved`, `Verification: Pending`).
- **Error & Empty States:**
  - *Listing quota reached:* Banner prompting upgrade at `/pricing` or archiving an inactive listing; **"Save as Draft"** remains permitted.
  - *Invalid file type/size:* Immediate client + server rejection explaining allowed formats (PDF, PNG, JPG, max size).
  - *Unsaved form exit:* Confirmation guard prevents accidental data loss.

```mermaid
flowchart TD
    A["Click 'List Your Business'"] --> B{"Logged In & Email Verified?"}
    B -- No --> C["Login / Register / Verify Email"]
    C --> D
    B -- Yes --> D{"Has 'business_owner' Role & Org Profile?"}
    D -- No --> E["Complete Role & Organization Profile (/dashboard/organization)"]
    E --> F["New Listing Wizard (/dashboard/listings/new) -> Business for Sale"]
    D -- Yes --> F
    F --> G["Configure Confidentiality + Financials + Media"]
    G --> H{"Action?"}
    H -- Save Draft --> I["Saved as Draft (/dashboard/listings)"]
    H -- Submit for Review --> J{"Active Listing Quota OK?"}
    J -- Exceeded --> K["Upgrade Prompt (/pricing) or Save as Draft"]
    J -- OK --> L["Status: pending_review -> Admin Queue"]
    L --> M["Optional: Submit Docs for 'Verified' Badge (/dashboard/verification)"]
```

---

### Journey 4: A Franchise Brand Submitting a Franchise Listing

- **Actor:** `franchise_brand` (authenticated, email-verified)
- **Starting Point:** `/dashboard` → **"Create Franchise Listing"**.
- **Screens Involved:** `/dashboard/organization`, `/dashboard/listings/new`, `/dashboard/verification`, `/opportunities/[slug]`, `/dashboard/connections`.
- **Steps:**
  1. Brand representative sets up Organization profile (brand name, HQ, logo, website, founding year).
  2. In `/dashboard/listings/new`, selects **"Franchise Opportunity"**.
  3. Enters franchise-specific parameters: target expansion countries/regions, total investment min/max, minimum liquid capital, initial franchise fee, royalty %, training & support overview, unit format (kiosk/storefront/master franchise), brochure PDF.
  4. Accepts Franchise Disclosure & accuracy disclaimer and submits for review.
  5. Brand also opens `/dashboard/verification`, uploads business registration + trademark/franchise authorization proof, and requests `Verified` status.
  6. Once admin approves listing and verification, the listing displays publicly with the `Verified` badge and routes investor connection requests into `/dashboard/connections`.
- **User Decisions:**
  - Target territories (single country vs. multi-region global expansion).
  - Whether to upload public marketing brochure alongside private verification docs.
- **Success State:** Franchise listing is live, searchable, comparable in `/compare`, and carrying an admin-approved `Verified` badge.
- **Error & Empty States:**
  - *Missing required franchise financial bounds (e.g., `investmentMin > investmentMax`):* Inline field error before submission.
  - *Verification rejected:* Notification with specific admin feedback reason and **"Resubmit Documents"** workflow.

```mermaid
flowchart TD
    A["Brand Dashboard (/dashboard)"] --> B["Ensure Organization Profile Complete"]
    B --> C["Create Listing -> Franchise Opportunity"]
    C --> D["Enter Investment Range, Liquid Capital, Royalty, Territories & Brochure"]
    D --> E["Submit Listing (pending_review)"]
    E --> F["Submit Entity Proof (/dashboard/verification)"]
    F --> G["Admin Reviews Listing & Verification Docs"]
    G --> H{"Approved?"}
    H -- Rejected / Changes Needed --> I["Notify Brand with Reason -> Edit & Resubmit"]
    I --> G
    H -- Approved --> J["Listing Live + 'Verified' Badge Shown -> Receives Investor Connections"]
```

---

### Journey 5: An Entrepreneur Finding a Strategic Partner

- **Actor:** `entrepreneur` (authenticated, email-verified)
- **Starting Point:** `/` or `/opportunities/partnerships` (or `/opportunities/joint-ventures`).
- **Screens Involved:** `/opportunities/partnerships`, `/opportunities/[slug]`, `/dashboard/saved`, Connection Request Modal, `/dashboard/messages`, `/dashboard/listings/new` (optional reverse post).
- **Steps:**
  1. Entrepreneur browses `/opportunities/partnerships` and filters by partnership type (`Distribution`, `Co-Branding`, `Master Licensee`), industry, and target country.
  2. Entrepreneur bookmarks 3 strong candidates (`Save`), then compares them from `/dashboard/saved`.
  3. Entrepreneur opens the best-fit opportunity (`/opportunities/[slug]`) and reviews what the partner offers vs. what partner profile is sought.
  4. Entrepreneur clicks **"Propose Partnership"** (Connection Request Modal), chooses role `Entrepreneur`, attaches a concise proposal note, and submits.
  5. If no existing listing matches, entrepreneur uses fallback path: posts their own **"Strategic Partnership"** listing (`/dashboard/listings/new`) to attract inbound partners.
- **User Decisions:**
  - Respond to existing partner listings vs. publish own partnership call.
  - Which shortlisted candidates to spend monthly connection credits on.
- **Success State:** Mutual connection accepted; active negotiation thread opened in `/dashboard/messages`.
- **Error & Empty States:**
  - *No matching partnerships in niche region:* Empty state suggests broadening region filter OR **"Post Your Own Partnership Opportunity"** CTA.
  - *Connection request declined:* Status updates to `declined`; repeat request to the same listing is blocked for cooldown window to prevent harassment.

```mermaid
flowchart TD
    A["Browse /opportunities/partnerships"] --> B["Filter by Partnership Type, Industry & Geography"]
    B --> C{"Matches Found?"}
    C -- No --> D["Empty State -> Broaden Filters or 'Post Partnership Listing' CTA"]
    C -- Yes --> E["Save Candidates -> Review in /dashboard/saved"]
    E --> F["Open Best-Fit Listing -> Click 'Propose Partnership'"]
    F --> G["Send Structured Connection Request"]
    G --> H{"Recipient Decision"}
    H -- Accepted --> I["1:1 Messaging Unlocked (/dashboard/messages)"]
    H -- Declined --> J["Cooldown Enforced; Explore Other Saved Candidates"]
```

---

### Journey 6: A User Discovering and Registering for an Event

- **Actor:** `guest` → `registered_user` (or any authenticated business role)
- **Starting Point:** Landing Page **"Upcoming Exhibitions & Events"** strip or `/events`.
- **Screens Involved:** `/events`, `/events/[slug]`, `/auth/login` (if guest), Registration Confirmation Modal, `/dashboard/events` (My Registrations).
- **Steps:**
  1. User browses `/events` and filters by Format (`In-Person`, `Virtual`, `Hybrid`), Date Range, Country, and Industry.
  2. User opens `/events/[slug]` to inspect agenda, speakers, local timezone + user's converted timezone, remaining spots, ticketing type (`Free RSVP` or `External Paid Registration`), and linked exhibiting brands.
  3. **If `ticketingType === "free_rsvp"`:** User clicks **"Register / RSVP"** (if `guest`, redirected to `/auth/login?redirect=/events/[slug]`). Authenticated + email-verified user confirms registration form and explicitly toggles `shareProfileWithOrganiser` privacy consent.
  4. System atomically checks remaining capacity, creates `EventRegistration`, generates unique `passCode` + `.ics` calendar download, and sends confirmation email + in-app notification.
  5. **If `ticketingType === "external_paid"`:** User sees clear notice and clicks **"Register on Organiser Site"** (`externalRegistrationUrl`); no native checkout or payout occurs on FranchiseDunia.
  6. For virtual/hybrid `free_rsvp` events, the private `virtualJoinUrl` becomes visible only on `/events/[slug]` and `/dashboard/events` for confirmed registrants (never exposed publicly).
- **User Decisions:**
  - Filter by in-person vs. virtual.
  - Opt-in to share profile with organiser/exhibitors (privacy consent).
- **Success State:** Confirmed seat stored in `event_registrations`, calendar invite downloaded, virtual join link unlocked if applicable.
- **Error & Empty States:**
  - *Event full (`registeredCount >= capacity`):* Disable registration CTA and show **"Registration Full"** state.
  - *Event already ended:* Show **"Past Event"** archive banner; disable registration.
  - *Already registered:* Show **"You're Registered"** badge, `.ics` download, and **"Cancel Registration"** option.

```mermaid
flowchart TD
    A["Events Directory (/events)"] --> B["Filter by Format, Date, Country, Industry"]
    B --> C["Event Detail (/events/[slug])"]
    C --> D{"Event Status?"}
    D -- Ended / Full --> E["Show 'Past Event' or 'Registration Full' State"]
    D -- Open --> F["Click 'Register / RSVP'"]
    F --> G{"Authenticated & Email Verified?"}
    G -- No --> H["Login / Register Flow -> Return to Event"]
    H --> I
    G -- Yes --> I["Confirm Registration + Privacy Consent"]
    I --> J["Atomic Capacity Check & Create EventRegistration"]
    J --> K["Confirmation Screen + .ics Calendar + Virtual Link (if virtual) + Email"]
```

---

### Journey 7: An Administrator Reviewing and Approving a Listing & Verification

- **Actor:** `admin`
- **Starting Point:** `/admin` Admin Dashboard overview showing queue counts.
- **Screens Involved:** `/admin`, `/admin/listings`, `/admin/verifications`, `/admin/verifications/[id]`, `/admin/audit-logs`.
- **Steps:**
  1. Admin logs in with privileged `admin` account and opens `/admin`.
  2. Admin selects `/admin/listings` queue (`status: pending_review`) and inspects a submitted opportunity (e.g., Investment or Franchise listing) for completeness, non-fraudulent claims, and category fit.
  3. Admin either clicks **Approve & Publish** or **Request Changes / Reject** (mandatory reason text).
  4. Next, Admin opens `/admin/verifications` (`status: pending`) and clicks a verification request.
  5. Admin reviews company registration details and opens private uploaded documents via short-lived signed URLs (each document access is recorded in `admin_activity_logs`).
  6. Admin completes verification checklist and clicks **Approve Verification** (grants `Verified` badge to Organization/Listing) or **Reject Verification** (with actionable resubmission reason).
  7. System updates MongoDB records, writes an immutable entry to `admin_activity_logs`, and notifies the owner via email & in-app notification.
- **User Decisions:**
  - Approve, request clarification/changes, or reject (and whether resubmission is allowed).
  - Escalate suspicious submission to moderation/suspension if fraudulent.
- **Success State:** Listing moderation and verification statuses accurately reflect review decision; full audit trail preserved.
- **Error & Empty States:**
  - *Empty queue:* Clean "All caught up — 0 pending items" state.
  - *Concurrent admin conflict (another admin already reviewed):* Optimistic status check returns `409 Conflict` ("This request was already processed by another administrator") and refreshes queue.
  - *Missing rejection reason:* Server and UI block rejection until a clear explanation is provided.

```mermaid
flowchart TD
    A["Admin Dashboard (/admin)"] --> B["Open Pending Listings (/admin/listings) or Verifications (/admin/verifications)"]
    B --> C{"Queue Empty?"}
    C -- Yes --> D["Empty State: 'No Pending Items'"]
    C -- No --> E["Inspect Submission + Private Docs (Signed URLs Logged)"]
    E --> F{"Concurrent Conflict?"}
    F -- Yes --> G["409 Conflict Notice -> Refresh Queue"]
    F -- No --> H{"Decision?"}
    H -- Approve --> I["Update Status -> Write admin_activity_logs -> Notify Owner"]
    H -- Reject / Request Changes --> J["Require Reason Note -> Update Status -> Write Audit Log -> Notify Owner"]
    H -- Fraud Detected --> K["Reject + Suspend Account/Listing -> Audit Log"]
```

---

### Journey 8: A Subscriber Upgrading to a Paid Plan

- **Actor:** Any authenticated user (`investor`, `entrepreneur`, `franchise_brand`, `business_owner`, `event_organiser`)
- **Starting Point:** `/pricing`, `/dashboard/billing`, or an in-app quota limit prompt (e.g., hitting active listing or monthly connection limit).
- **Screens Involved:** `/pricing`, `/dashboard/billing`, Configurable Hosted Payment Checkout (pending `OD-08`, candidate e.g. Stripe Checkout), `/dashboard/billing/success`, `/dashboard/billing/cancel`.
- **Steps:**
  1. User reviews plan comparison on `/pricing` (Free vs. Paid tiers, monthly/annual billing toggle, transparent note that paid plans never buy `Verified` status or editorial `Featured` placement).
  2. User selects a Paid plan and clicks **"Upgrade"**.
  3. If unauthenticated, redirected to `/auth/login?redirect=/pricing`.
  4. Backend invokes the configured `PaymentProvider` adapter (`POST /api/v1/subscriptions/checkout`) and returns the hosted `checkoutUrl`.
  5. User completes payment on the hosted checkout page (PCI scope stays off FranchiseDunia servers).
  6. Payment provider sends signed webhook to `/api/v1/webhooks/payments/:provider` → backend verifies cryptographic signature, enforces `providerEventId` idempotency, transitions any prior active subscription to `replaced`, inserts/activates the new `Subscription` + `Payment` documents, and emits confirmation notification.
  7. User lands on `/dashboard/billing/success`; frontend polls or fetches `/api/v1/subscriptions/me` until active entitlement reflects, then unlocks expanded quotas immediately.
- **User Decisions:**
  - Plan tier selection and billing interval (monthly vs. annual).
  - Proceed to payment vs. remain on Free tier.
- **Success State:** Active paid subscription persisted in MongoDB, invoice recorded in `payments`, expanded limits immediately usable.
- **Error & Empty States:**
  - *User cancels checkout:* Redirected to `/dashboard/billing/cancel` with no charge and option to retry.
  - *Payment declined:* Gateway displays decline message; subscription remains on current tier.
  - *Webhook delay on return:* `/dashboard/billing/success` shows `"Confirming your payment..."` state with auto-retry before falling back to support guidance if webhook hasn't arrived within ~15 seconds.

```mermaid
flowchart TD
    A["Pricing Page (/pricing) or Quota Prompt"] --> B["Select Paid Plan -> Click 'Upgrade'"]
    B --> C{"Authenticated?"}
    C -- No --> D["Login (/auth/login) -> Return to /pricing"]
    D --> E
    C -- Yes --> E["POST /api/v1/subscriptions/checkout -> Hosted Checkout"]
    E --> F{"Checkout Outcome?"}
    F -- Cancelled --> G["Cancel Page (/dashboard/billing/cancel) -> Plan Unchanged"]
    F -- Payment Failed --> H["Gateway Error -> Retry or Change Card"]
    F -- Paid --> I["Redirect to /dashboard/billing/success"]
    I --> J["Signed Webhook Updates MongoDB subscriptions & payments"]
    J --> K["Entitlements Active -> Updated Quotas in /dashboard/billing"]
```
