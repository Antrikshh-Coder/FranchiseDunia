# 07 — Database Design (MongoDB): FranchiseDunia

**Document Status:** Phase 0 Final Patch  
**Last Updated:** 2026-12-05  
**Database Engine:** MongoDB (with Mongoose ODM schema governance)

---

## Table of Contents

1. [Data Modeling Principles](#1-data-modeling-principles)
2. [Entity Relationship Overview](#2-entity-relationship-overview)
3. [Collection Specifications (`3.1`–`3.17`)](#3-collection-specifications)
   - [3.1 `users`](#31-users) · [3.2 `refresh_tokens`](#32-refresh_tokens) · [3.3 `profiles`](#33-profiles) · [3.4 `organizations`](#34-organizations) · [3.5 `opportunity_categories`](#35-opportunity_categories) · [3.6 `opportunities`](#36-opportunities) · [3.7 `events`](#37-events) · [3.8 `event_registrations`](#38-event_registrations) · [3.9 `saved_opportunities`](#39-saved_opportunities) · [3.10 `connections`](#310-connections) · [3.11 `conversations` & `messages`](#311-conversations--messages) · [3.12 `notifications`](#312-notifications) · [3.13 `subscriptions` & `payments`](#313-subscriptions--payments) · [3.14 `verification_requests`](#314-verification_requests) · [3.15 `reports`](#315-reports) · [3.16 `admin_activity_logs`](#316-admin_activity_logs) · [3.17 `investment_jurisdictions`](#317-investment_jurisdictions)
4. [Example MongoDB Documents](#4-example-mongodb-documents)

---

## 1. Data Modeling Principles

1. **Reference vs. Embed Discipline:**
   - **Embed** tightly coupled, bounded subdocuments read together on every fetch (e.g., `opportunities.franchiseDetails`, `events.location`, `verification_requests.documents[]`).
   - **Reference (`ObjectId`)** unbounded or independently queried collections (`messages`, `event_registrations`, `saved_opportunities`, `notifications`, `admin_activity_logs`) to stay well below MongoDB's 16 MB document limit and avoid write contention.
2. **Polymorphic Cleanliness on `opportunities`:**
   - All 5 opportunity types (`franchise`, `business_for_sale`, `joint_venture`, `strategic_partnership`, `investment`) share core discovery fields (`title`, `slug`, `opportunityType`, `categoryId`, `country`, `currency`, `financialMinMinor`, `financialMaxMinor`, `status`, `verificationStatus`, `editorialFeatured`, `paidPromotion`) in one `opportunities` collection so unified cross-category search runs in a single indexed query, paired with a type-specific embedded `details` subdocument.
   - `events` are modeled in their own `events` collection because scheduling (`startAt`, `endAt`, `timezone`), capacity, MVP free-RSVP vs. external-paid ticketing, and attendee registrations (`event_registrations`) differ structurally from listings.
3. **Strict Three-Way Separation (Moderation vs. Verification vs. Editorial Featuring vs. Paid Promotion):**
   - `status` (moderation lifecycle: `draft` | `pending_review` | `published` | `rejected` | `paused` | `archived`)
   - `verificationStatus` (admin trust verification: `unverified` | `pending` | `verified` | `rejected` | `revoked`)
   - `editorialFeatured` (MVP admin-curated non-paid featuring: `{ isFeatured, featuredAt, featuredByAdminId, featuredUntil }`)
   - `paidPromotion` (Phase 5 deferred sponsored boosts: `{ isSponsored, sponsoredUntil, promotionPlanId }` — inactive in MVP)
4. **Exact Monetary Modeling (No Floating-Point Arithmetic):**
   - All monetary fields use **integer minor units** (`*Minor`, `Int64`/safe integer, e.g., `$75,000.00` USD → `7500000`) paired with an explicit **ISO 4217 `currency` code** (`USD`, `INR`, `GBP`, `EUR`, etc.). Percentages use integer **basis points** (`*Bps`, e.g., `6.00%` → `600`).
   - Queries and comparisons MUST scope to the same `currency`; different currencies are never compared as numerically equivalent.
5. **Soft Deletion, Subscription History & Audit Integrity:**
   - Critical records (`users`, `organizations`, `opportunities`, `subscriptions`, `payments`, `admin_activity_logs`) preserve history rather than overwriting or hard-deleting records.

---

## 2. Entity Relationship Overview

```mermaid
erDiagram
    USERS ||--|| PROFILES : "has 1:1"
    USERS ||--o{ ORGANIZATIONS : "owns/manages"
    USERS ||--o{ REFRESH_TOKENS : "sessions"
    USERS ||--o{ SUBSCRIPTIONS : "subscribes"
    SUBSCRIPTIONS ||--o{ PAYMENTS : "generates"

    ORGANIZATIONS ||--o{ OPPORTUNITIES : "publishes"
    OPPORTUNITY_CATEGORIES ||--o{ OPPORTUNITIES : "categorizes"
    ORGANIZATIONS ||--o{ EVENTS : "hosts"

    EVENTS ||--o{ EVENT_REGISTRATIONS : "receives"
    USERS ||--o{ EVENT_REGISTRATIONS : "attends"

    USERS ||--o{ SAVED_OPPORTUNITIES : "bookmarks"
    OPPORTUNITIES ||--o{ CONNECTIONS : "target of"
    USERS ||--o{ CONNECTIONS : "sends/receives"
    CONNECTIONS ||--o| CONVERSATIONS : "unlocks"
    CONVERSATIONS ||--o{ MESSAGES : "contains"

    ORGANIZATIONS ||--o{ VERIFICATION_REQUESTS : "verified via"
    OPPORTUNITIES ||--o{ VERIFICATION_REQUESTS : "verified via"
    USERS ||--o{ REPORTS : "submits"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ ADMIN_ACTIVITY_LOGS : "performs (admin)"
    USERS ||--o{ INVESTMENT_JURISDICTIONS : "enables (admin)"
    INVESTMENT_JURISDICTIONS ||--o{ OPPORTUNITIES : "gates investment country"
```

---

## 3. Collection Specifications

### 3.1 `users`
- **Purpose:** Core authentication identity, multi-role authorization, and account status.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `email`: `String` (lowercased, trimmed)
  - `passwordHash`: `String` (`argon2id`)
  - `roles`: `[String]` — enum: `registered_user`, `investor`, `entrepreneur`, `franchise_brand`, `business_owner`, `event_organiser`, `admin` *(Note: `guest` is an unauthenticated visitor concept and is NEVER persisted here; every persisted user MUST carry `registered_user`)*
  - `emailVerified`: `Boolean` (default `false`)
  - `emailVerificationTokenHash`: `String | null`
  - `emailVerificationExpiresAt`: `Date | null`
  - `passwordResetTokenHash`: `String | null`
  - `passwordResetExpiresAt`: `Date | null`
  - `acceptedTermsAt`: `Date` (required on registration)
  - `acceptedTermsVersion`: `String` (e.g., `"2026-12-01"`)
  - `acceptedPrivacyVersion`: `String` (e.g., `"2026-12-01"`)
  - `accountStatus`: `String` — `active` | `suspended` | `deleted`
  - `onboardingCompleted`: `Boolean`
  - `activePlanCode`: `String` (denormalized read cache: `free`, etc.)
  - `lastLoginAt`, `createdAt`, `updatedAt`: `Date`
- **Validation Rules:** Valid email format; `roles` non-empty array containing `registered_user`; `passwordHash` and `acceptedTermsAt` required.
- **Indexes:** `{ email: 1 }` (unique), `{ roles: 1, accountStatus: 1 }`.
- **Sensitive Data Considerations:** Never project `passwordHash`, reset tokens, or verification token hashes into API responses (`select: false` in Mongoose).

### 3.2 `refresh_tokens`
- **Purpose:** Track active rotating refresh sessions for secure revocation and multi-device logout.
- **Important Fields:** `_id` (`ObjectId`), `userId` (`ObjectId` → `users`), `tokenHash` (`String`), `familyId` (`String`), `userAgent` (`String`), `ipAddress` (`String`), `expiresAt` (`Date`), `revokedAt` (`Date | null`), `createdAt` (`Date`).
- **Indexes:** `{ tokenHash: 1 }` (unique), `{ userId: 1, revokedAt: 1 }`, `{ expiresAt: 1 }` (TTL index `expireAfterSeconds: 0`).
- **Sensitive Data:** Store SHA-256 hash of opaque token only, never raw token.

### 3.3 `profiles`
- **Purpose:** Public/authenticated personal profile and investment/partnership preferences.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `userId`: `ObjectId` → `users` (unique 1:1)
  - `fullName`: `String` (2–100 chars)
  - `headline`: `String` (max 160 chars)
  - `bio`: `String` (max 2000 chars)
  - `avatarUrl`: `String | null` (public bucket URL)
  - `country`: `String` (ISO 3166-1 alpha-2)
  - `city`: `String`
  - `preferredIndustries`: `[ObjectId]` → `opportunity_categories`
  - `investmentBudget`: `{ minMinor: Number, maxMinor: Number, currency: String, visibility: "private" | "connections_only" | "public" }` *(integer minor units + ISO 4217 currency)*
  - `linkedinUrl`, `websiteUrl`: `String | null`
  - `createdAt`, `updatedAt`: `Date`
- **Indexes:** `{ userId: 1 }` (unique), `{ country: 1 }`.
- **Sensitive Data:** Respect `investmentBudget.visibility` in serialization; never store government IDs here.

### 3.4 `organizations`
- **Purpose:** Company, franchise brand, seller entity, or event organiser storefront with independent verification state. In MVP, each organization has a single authoritative `ownerUserId` (multi-user team membership deferred to Phase 5).
- **Important Fields:**
  - `_id`: `ObjectId`
  - `ownerUserId`: `ObjectId` → `users`
  - `name`: `String`
  - `slug`: `String` (unique URL slug)
  - `entityType`: `String` — `franchise_brand` | `company` | `investment_firm` | `event_organiser`
  - `tagline`, `description`, `logoUrl`, `websiteUrl`, `headquartersCountry`, `headquartersCity`, `foundedYear`
  - `industries`: `[ObjectId]` → `opportunity_categories`
  - `verificationStatus`: `String` — `unverified` | `pending` | `verified` | `rejected` | `revoked` (default `unverified`)
  - `verifiedAt`: `Date | null`
  - `status`: `String` — `active` | `suspended`
  - `createdAt`, `updatedAt`: `Date`
- **Indexes:** `{ slug: 1 }` (unique), `{ ownerUserId: 1 }`, `{ verificationStatus: 1, status: 1 }`.
- **Sensitive Data:** Corporate registration numbers/tax IDs live in `verification_requests`, not public `organizations`.

### 3.5 `opportunity_categories`
- **Purpose:** Standardized global taxonomy for sectors/industries (e.g., Food & Beverage, Retail, SaaS & Tech, Healthcare) and opportunity types.
- **Important Fields:** `_id` (`ObjectId`), `name` (`String`), `slug` (`String`), `parentId` (`ObjectId | null`), `iconKey` (`String`), `description` (`String`), `isActive` (`Boolean`), `sortOrder` (`Number`).
- **Indexes:** `{ slug: 1 }` (unique), `{ isActive: 1, sortOrder: 1 }`.

### 3.6 `opportunities`
- **Purpose:** Unified marketplace collection for Franchises, Businesses for Sale, Joint Ventures, Strategic Partnerships, and Investment Opportunities.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `organizationId`: `ObjectId` → `organizations`
  - `ownerUserId`: `ObjectId` → `users`
  - `opportunityType`: `String` — `franchise` | `business_for_sale` | `joint_venture` | `strategic_partnership` | `investment`
  - `categoryId`: `ObjectId` → `opportunity_categories`
  - `title`: `String` (10–140 chars)
  - `slug`: `String` (unique)
  - `summary`: `String` (max 400 chars)
  - `description`: `String` (max 8000 chars)
  - `country`: `String` (ISO alpha-2 or `"GLOBAL"`)
  - `targetRegions`: `[String]`
  - `city`: `String | null`
  - `currency`: `String` (ISO 4217, e.g., `USD`, `INR`, `GBP`, `EUR` — required whenever any `*Minor` amount is set)
  - `financialMinMinor`: `Number | null` *(integer minor units, e.g. cents/paise)*
  - `financialMaxMinor`: `Number | null` *(integer minor units)*
  - `confidentialMode`: `Boolean` (default `false`; hides exact legal name/address in public teaser for `business_for_sale`)
  - `mediaUrls`: `[String]` (public CDN URLs from `public_media` uploads)
  - `publicBrochureUrl`: `String | null`
  - `confidentialDocs`: `[{ docId: String, originalFilename: String, storageKey: String, uploadedAt: Date }]` *(private bucket keys from `confidential_doc` uploads; NEVER returned in public payloads)*
  - `details`: `Mixed / Discriminated Subdocument` keyed by `opportunityType` (all monetary fields in integer `*Minor` units with listing `currency`; percentages in integer basis points `*Bps`):
    - *franchise:* `{ franchiseFeeMinor, royaltyBps, liquidCapitalMinMinor, unitFormats, supportSummary, contractYears }`
    - *business_for_sale:* `{ askingPriceMinor, annualRevenueMinor, ebitdaMinor, yearEstablished, employeeRange, reasonForSelling, assetsIncluded, sellerFinancing }`
    - *joint_venture:* `{ proposedStructure, proposerContribution, partnerSought, targetCapitalMinor, timelineMonths }`
    - *strategic_partnership:* `{ partnershipModel, mutualValue, eligibilityCriteria, exclusivity }`
    - *investment:* `{ stage, instrumentType, targetRaiseMinor, minTicketMinor, useOfFunds, jurisdiction }` *(publishing gated by `investment_jurisdictions`)*
  - `status`: `String` — `draft` | `pending_review` | `published` | `rejected` | `paused` | `archived`
  - `moderationNotes`: `String | null`
  - `verificationStatus`: `String` — `unverified` | `pending` | `verified` | `rejected` | `resubmission_required` | `revoked`
  - `editorialFeatured`: `{ isFeatured: Boolean, featuredAt: Date | null, featuredByAdminId: ObjectId | null, featuredUntil: Date | null }` *(MVP admin-curated only; non-paid)*
  - `paidPromotion`: `{ isSponsored: Boolean, sponsoredUntil: Date | null, promotionPlanId: String | null }` *(Phase 5 deferred; always `{ isSponsored: false }` in MVP)*
  - `publishedAt`, `createdAt`, `updatedAt`: `Date`
- **Validation Rules:** All `*Minor` and `*Bps` fields must be safe integers (`>= 0`); `financialMinMinor <= financialMaxMinor` when both present; `opportunityType` matches `details` schema via Zod & Mongoose discriminator/validator; for `investment`, `country` MUST match an enabled `investment_jurisdictions` record with `legalApprovalRef` before transition to `pending_review`/`published`.
- **Indexes:**
  - `{ slug: 1 }` (unique)
  - `{ status: 1, opportunityType: 1, country: 1, verificationStatus: 1, publishedAt: -1 }`
  - `{ status: 1, currency: 1, financialMinMinor: 1, financialMaxMinor: 1 }`
  - `{ status: 1, "editorialFeatured.isFeatured": 1, publishedAt: -1 }`
  - `{ ownerUserId: 1, status: 1 }`
  - Text index `{ title: "text", summary: "text", description: "text" }` (weights: title 10, summary 5, description 1).
- **Sensitive Data:** Confidential deal financials or diligence files referenced via private storage keys only inside gated access checks, never in public `mediaUrls`.

### 3.7 `events`
- **Purpose:** Exhibitions, franchise expos, investor summits, webinars, and networking conferences.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `organiserUserId`: `ObjectId` → `users`
  - `organizationId`: `ObjectId` → `organizations`
  - `title`, `slug`, `summary`, `description`, `bannerUrl`
  - `format`: `String` — `in_person` | `virtual` | `hybrid`
  - `ticketingType`: `String` — `free_rsvp` | `external_paid` *(MVP supports native free RSVP or linking out to an external registration URL for paid events; no native paid checkout or organiser payouts in MVP)*
  - `externalRegistrationUrl`: `String | null` *(required `https://` URL when `ticketingType === "external_paid"`, must be `null` when `free_rsvp`)*
  - `categoryId`: `ObjectId` → `opportunity_categories`
  - `startAt`, `endAt`: `Date` (UTC)
  - `timezone`: `String` (IANA, e.g., `Asia/Kolkata`, `America/New_York`)
  - `location`: `{ country: String, city: String, venueName: String, address: String }`
  - `virtualJoinUrl`: `String | null` (projected ONLY to confirmed registrants, `organiserUserId`, or `admin`)
  - `capacity`: `Number | null` (`>= 1` for `free_rsvp`; optional for `external_paid`)
  - `registeredCount`: `Number` (atomic counter, default `0`)
  - `exhibitorOrganizationIds`: `[ObjectId]` → `organizations`
  - `status`: `String` — `draft` | `pending_review` | `published` | `rejected` | `cancelled` | `completed`
  - `moderationNotes`: `String | null`
  - `verificationStatus`: `String` — `unverified` | `pending` | `verified` | `rejected` | `resubmission_required` | `revoked`
  - `editorialFeatured`: `{ isFeatured: Boolean, featuredAt: Date | null, featuredByAdminId: ObjectId | null, featuredUntil: Date | null }`
  - `createdAt`, `updatedAt`: `Date`
- **Validation Rules:** `endAt > startAt`; `registeredCount <= capacity`.
- **Indexes:** `{ slug: 1 }` (unique), `{ status: 1, startAt: 1, format: 1, "location.country": 1 }`, `{ organiserUserId: 1 }`.
- **Sensitive Data:** Exclude `virtualJoinUrl` and private `location.address` (if invite-only) from public `GET /events` responses.

### 3.8 `event_registrations`
- **Purpose:** Scalable RSVP/attendance tracking linking users to events without bloating `events`.
- **Important Fields:** `_id` (`ObjectId`), `eventId` (`ObjectId` → `events`), `userId` (`ObjectId` → `users`), `status` (`confirmed` | `cancelled`), `passCode` (`String`, unique per event), `shareProfileWithOrganiser` (`Boolean`), `attendeeNotes` (`String`), `registeredAt`, `cancelledAt` (`Date | null`).
- **Indexes:** `{ eventId: 1, userId: 1 }` (unique), `{ userId: 1, status: 1 }`, `{ passCode: 1 }` (unique).

### 3.9 `saved_opportunities`
- **Purpose:** Authenticated user bookmarks across both `opportunities` and `events`.
- **Important Fields:** `_id` (`ObjectId`), `userId` (`ObjectId` → `users`), `targetType` (`opportunity` | `event`), `targetId` (`ObjectId`), `createdAt` (`Date`).
- **Indexes:** `{ userId: 1, targetType: 1, targetId: 1 }` (unique), `{ userId: 1, createdAt: -1 }`.

### 3.10 `connections`
- **Purpose:** Structured, spam-resistant connection requests gating 1:1 messaging.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `senderId`: `ObjectId` → `users`
  - `recipientId`: `ObjectId` → `users`
  - `opportunityId`: `ObjectId | null` → `opportunities`
  - `senderRoleContext`: `String` (e.g., `investor`, `entrepreneur`)
  - `introMessage`: `String` (20–1000 chars)
  - `statedBudget`: `{ amountMinor: Number, currency: String } | null` *(integer minor units + ISO 4217 currency)*
  - `status`: `String` — `pending` | `accepted` | `declined` | `blocked` | `withdrawn`
  - `confidentialAccessGranted`: `Boolean` (default `false`; set by `business_owner` for confidential listings)
  - `respondedAt`, `cooldownUntil`, `createdAt`, `updatedAt`: `Date`
- **Indexes:** `{ senderId: 1, recipientId: 1, opportunityId: 1 }`, `{ recipientId: 1, status: 1, createdAt: -1 }`, `{ senderId: 1, createdAt: -1 }`.

### 3.11 `conversations` & `messages`
- **`conversations` Important Fields:** `_id` (`ObjectId`), `connectionId` (`ObjectId` → `connections`, unique), `participantIds` (`[ObjectId]`, size 2), `opportunityId` (`ObjectId | null`), `lastMessagePreview` (`String`), `lastMessageAt` (`Date`), `unreadCounts` (`Map<String, Number>`), `isBlocked` (`Boolean`), `blockedByUserId` (`ObjectId | null`), `createdAt`, `updatedAt`.
  - *Indexes:* `{ participantIds: 1, lastMessageAt: -1 }`, `{ connectionId: 1 }` (unique).
- **`messages` Important Fields:** `_id` (`ObjectId`), `conversationId` (`ObjectId` → `conversations`), `senderId` (`ObjectId` → `users`), `body` (`String`, 1–4000 chars), `readBy` (`[{ userId: ObjectId, readAt: Date }]`), `createdAt` (`Date`).
  - *Indexes:* `{ conversationId: 1, createdAt: -1 }`.
- **Sensitive Data:** Strictly restricted to `participantIds` (admins cannot casually browse private chats unless investigating a reported conversation snapshot).

### 3.12 `notifications`
- **Purpose:** In-app notification feed with deep links.
- **Important Fields:** `_id` (`ObjectId`), `userId` (`ObjectId` → `users`), `type` (`connection_received` | `connection_accepted` | `new_message` | `listing_status` | `verification_status` | `event_reminder` | `subscription_event` | `report_update`), `title` (`String`), `body` (`String`), `actionUrl` (`String`), `isRead` (`Boolean`), `readAt` (`Date | null`), `createdAt` (`Date`).
- **Indexes:** `{ userId: 1, isRead: 1, createdAt: -1 }`, `{ createdAt: 1 }` (optional TTL for old read notifications after 180 days).

### 3.13 `subscriptions` & `payments`
- **`subscriptions` Important Fields:** `_id` (`ObjectId`), `userId` (`ObjectId` → `users`), `planCode` (`free` | configurable paid plan codes), `billingInterval` (`monthly` | `annual` | `none`), `providerName` (`String`, configurable — e.g. `"none"` for free, `"stripe"` candidate pending `OD-08`), `providerCustomerId` (`String | null`), `providerSubscriptionId` (`String | null`), `status` (`active` | `trialing` | `past_due` | `incomplete` | `canceled` | `expired` | `replaced`), `replacedBySubscriptionId` (`ObjectId | null`), `currentPeriodStart`, `currentPeriodEnd`, `cancelAtPeriodEnd` (`Boolean`), `canceledAt` (`Date | null`), `endedAt` (`Date | null`), `createdAt`, `updatedAt`.
  - *Indexes (Supports Full History + Single Active Subscription):*
    - Partial unique index: `{ userId: 1 }` with `{ unique: true, partialFilterExpression: { status: { $in: ["active", "trialing", "past_due", "incomplete"] } } }` — enforces at most one active/open subscription per user while preserving all historical `canceled`, `expired`, and `replaced` subscription documents.
    - History query index: `{ userId: 1, createdAt: -1 }`.
    - Provider lookup indexes:
      - `{ providerName: 1, providerCustomerId: 1 }` (non-unique lookup index)
      - **Partial unique index** on `{ providerName: 1, providerSubscriptionId: 1 }` with `{ unique: true, partialFilterExpression: { providerSubscriptionId: { $type: "string" } } }`.
      - *Why partial `$type: "string"` instead of `sparse` or plain `unique`:* Free-tier subscriptions have no external billing subscription (`providerSubscriptionId: null`). In MongoDB, a standard unique index treats `null` as an indexed key (causing `E11000` duplicate-key collisions after the first free user), and a `sparse` unique index only skips documents where the field is absent (`undefined`), still indexing explicit `null` values. Filtering with `providerSubscriptionId: { $type: "string" }` guarantees uniqueness across real external provider subscription IDs while allowing unlimited free subscriptions with `providerSubscriptionId: null` without collision.
  - *Lifecycle & Webhook Idempotency:* Upgrades/plan replacements atomically transition the prior open subscription to `replaced` (`replacedBySubscriptionId` set) inside a MongoDB transaction before activating the new document. Incoming webhooks verify HMAC signatures, check `payments.providerEventId` uniqueness, and reject out-of-order stale events using event timestamps.
- **`payments` Important Fields:** `_id` (`ObjectId`), `userId` (`ObjectId` → `users`), `subscriptionId` (`ObjectId` → `subscriptions`), `providerName` (`String`), `providerEventId` (`String`, unique for webhook idempotency), `providerInvoiceId` (`String`), `amountMinor` (`Number`, integer minor units), `currency` (`String`, ISO 4217), `status` (`succeeded` | `failed` | `refunded`), `invoicePdfUrl` (`String | null`), `paidAt`, `createdAt`.
  - *Indexes:* `{ providerName: 1, providerEventId: 1 }` (unique), `{ userId: 1, createdAt: -1 }`.
- **Sensitive Data:** Zero raw credit card PAN/CVV numbers ever stored; PCI-DSS card handling stays strictly with the configured `PaymentProvider`.

### 3.14 `verification_requests`
- **Purpose:** Formal audit workflow for administrator approval of `Verified` status on Organizations or Opportunities.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `targetType`: `String` — `organization` | `opportunity`
  - `targetId`: `ObjectId`
  - `submittedByUserId`: `ObjectId` → `users`
  - `legalEntityName`: `String`
  - `registrationNumber`: `String` (encrypted at field level or restricted strictly to owner/admin)
  - `jurisdictionCountry`: `String`
  - `officialWebsite`: `String`
  - `documents`: `[{ docId: String, docType: String, originalFilename: String, storageKey: String, uploadedAt: Date }]` *(private bucket keys only)*
  - `status`: `String` — `pending` | `verified` | `rejected` | `resubmission_required` | `revoked` *(matches entity `verificationStatus` after review)*
  - `reviewedByAdminId`: `ObjectId | null` → `users`
  - `reviewNotes`: `String | null`
  - `rejectionReason`: `String | null`
  - `reviewedAt`, `createdAt`, `updatedAt`: `Date`
- **Indexes:** `{ status: 1, createdAt: 1 }`, `{ targetType: 1, targetId: 1, createdAt: -1 }`, `{ submittedByUserId: 1 }`.
- **Sensitive Data:** `registrationNumber` and `documents[].storageKey` must NEVER be exposed on public endpoints.

### 3.15 `reports`
- **Purpose:** User-submitted moderation flags against listings, events, organizations, profiles, or messages.
- **Important Fields:** `_id` (`ObjectId`), `reporterUserId` (`ObjectId` → `users`), `targetType` (`opportunity` | `event` | `organization` | `user` | `message`), `targetId` (`ObjectId`), `reasonCategory` (`scam_or_fraud` | `misleading_financials` | `impersonation` | `spam_or_solicitation` | `inappropriate_content` | `other`), `details` (`String`), `evidenceSnapshot` (`Mixed`), `status` (`open` | `under_review` | `resolved_action_taken` | `dismissed`), `resolvedByAdminId` (`ObjectId | null`), `resolutionNotes` (`String | null`), `resolvedAt`, `createdAt`, `updatedAt`.
- **Indexes:** `{ status: 1, createdAt: 1 }`, `{ reporterUserId: 1, targetType: 1, targetId: 1 }`.

### 3.16 `admin_activity_logs`
- **Purpose:** Immutable, append-only audit trail of every administrative action and sensitive document access.
- **Important Fields:** `_id` (`ObjectId`), `adminUserId` (`ObjectId` → `users`), `action` (`String`, e.g., `VERIFICATION_APPROVED`, `VERIFICATION_DOC_VIEWED`, `LISTING_PUBLISHED`, `USER_SUSPENDED`, `REPORT_RESOLVED`), `targetType` (`String`), `targetId` (`ObjectId`), `reason` (`String | null`), `metadata` (`Mixed`), `ipAddress` (`String`), `createdAt` (`Date`).
- **Validation Rules:** Append-only (API exposes `GET` only; no `PUT`/`PATCH`/`DELETE` endpoints exist).
- **Indexes:** `{ adminUserId: 1, createdAt: -1 }`, `{ targetType: 1, targetId: 1, createdAt: -1 }`, `{ createdAt: -1 }`.

### 3.17 `investment_jurisdictions`
- **Purpose:** Configurable administrator-controlled allowlist governing which countries/jurisdictions permit `investment` opportunity publishing. **All jurisdictions remain disabled by default (`isPublishingEnabled: false`)** until independent legal counsel approval is obtained, retained securely, and enabled by an authorized administrator.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `countryCode`: `String` (ISO 3166-1 alpha-2, uppercase)
  - `countryName`: `String`
  - `isPublishingEnabled`: `Boolean` (default `false` — never auto-enabled)
  - `legalApprovalRef`: `String | null` *(mandatory reference ID to signed legal counsel memo/clearance before enabling)*
  - `approvedByLegalCounsel`: `String | null` *(name/firm & bar/license identifier of independent legal counsel)*
  - `legalCounselEmail`: `String | null` *(counsel email of approving legal reviewer; used to prevent admin self-certification)*
  - `legalApprovalDocStorageKey`: `String | null` *(private vault storage key retaining the signed legal memo/evidence; never exposed publicly)*
  - `legalApprovedAt`: `Date | null`
  - `enabledByAdminId`: `ObjectId | null` → `users` *(authorized admin who toggled the flag; MUST NOT match `legalCounselEmail` or self-certify legal approval)*
  - `lastModifiedByAdminId`: `ObjectId | null` → `users`
  - `requiredDisclaimers`: `String` (jurisdiction-specific risk banner text)
  - `updatedAt`, `createdAt`: `Date`
- **Validation & Governance Rules:**
  - Only authorized `admin` users may create, enable, disable, or update records.
  - `isPublishingEnabled: true` CANNOT be saved unless `legalApprovalRef`, `approvedByLegalCounsel`, `legalCounselEmail`, `legalApprovalDocStorageKey`, and `legalApprovedAt` are all populated.
  - **No Self-Certification:** The enabling administrator (`enabledByAdminId`) cannot self-certify legal approval (`adminUser.email !== legalCounselEmail` and `approvedByLegalCounsel` cannot be an admin self-attestation).
  - Every creation, enable, disable, or disclaimer change MUST emit an immutable `admin_activity_logs` record (`JURISDICTION_CREATED`, `JURISDICTION_ENABLED`, `JURISDICTION_DISABLED`, `JURISDICTION_UPDATED`).
- **Indexes:** `{ countryCode: 1 }` (unique), `{ isPublishingEnabled: 1 }`.
- **Sensitive Data:** `legalApprovalDocStorageKey` points to the isolated Private Vault Bucket and is accessible solely to `admin` users via `60s` signed GET URLs (with access logged in `admin_activity_logs`).

---

## 4. Example MongoDB Documents

### Example 1: `users`
```json
{
  "_id": { "$oid": "6751a1001b2c3d4e5f6a0001" },
  "email": "ananya.sharma@example.com",
  "passwordHash": "$argon2id$v=19$m=65536,t=3,p=4$...",
  "roles": ["registered_user", "investor", "entrepreneur"],
  "emailVerified": true,
  "acceptedTermsAt": { "$date": "2026-11-12T10:15:00Z" },
  "acceptedTermsVersion": "2026-12-01",
  "acceptedPrivacyVersion": "2026-12-01",
  "accountStatus": "active",
  "onboardingCompleted": true,
  "activePlanCode": "free",
  "lastLoginAt": { "$date": "2026-12-05T05:30:00Z" },
  "createdAt": { "$date": "2026-11-12T10:15:00Z" },
  "updatedAt": { "$date": "2026-12-05T05:30:00Z" }
}
```

### Example 2: `opportunities` (Franchise Opportunity)
```json
{
  "_id": { "$oid": "6751a2001b2c3d4e5f6a0042" },
  "organizationId": { "$oid": "6751a1501b2c3d4e5f6a0010" },
  "ownerUserId": { "$oid": "6751a1001b2c3d4e5f6a0002" },
  "opportunityType": "franchise",
  "categoryId": { "$oid": "6751a0501b2c3d4e5f6a0005" },
  "title": "Urban Brew Coffee — Master & Single-Unit Franchise",
  "slug": "urban-brew-coffee-franchise",
  "summary": "Specialty coffee kiosk and cafe franchise expanding across Southeast Asia, MENA, and Europe.",
  "description": "Full turnkey cafe model with centralized roasting supply chain, barista training, and site-selection support.",
  "country": "GLOBAL",
  "targetRegions": ["IN", "AE", "GB", "SG"],
  "currency": "USD",
  "financialMinMinor": 7500000,
  "financialMaxMinor": 18000000,
  "confidentialMode": false,
  "mediaUrls": ["https://cdn.franchisedunia.example/listings/urban-brew-1.webp"],
  "publicBrochureUrl": "https://cdn.franchisedunia.example/brochures/urban-brew.pdf",
  "confidentialDocs": [],
  "details": {
    "franchiseFeeMinor": 2500000,
    "royaltyBps": 600,
    "liquidCapitalMinMinor": 5000000,
    "unitFormats": ["Kiosk", "High-Street Cafe"],
    "supportSummary": "4-week launch training, POS playbook, regional supply logistics",
    "contractYears": 5
  },
  "status": "published",
  "verificationStatus": "verified",
  "editorialFeatured": {
    "isFeatured": true,
    "featuredAt": { "$date": "2026-11-29T10:00:00Z" },
    "featuredByAdminId": { "$oid": "6751a1001b2c3d4e5f6a0090" },
    "featuredUntil": null
  },
  "paidPromotion": {
    "isSponsored": false,
    "sponsoredUntil": null,
    "promotionPlanId": null
  },
  "publishedAt": { "$date": "2026-11-28T09:00:00Z" },
  "createdAt": { "$date": "2026-11-25T14:20:00Z" },
  "updatedAt": { "$date": "2026-11-28T09:00:00Z" }
}
```

### Example 3: `verification_requests`
```json
{
  "_id": { "$oid": "6751a5001b2c3d4e5f6a0099" },
  "targetType": "organization",
  "targetId": { "$oid": "6751a1501b2c3d4e5f6a0010" },
  "submittedByUserId": { "$oid": "6751a1001b2c3d4e5f6a0002" },
  "legalEntityName": "Urban Brew Hospitality Pvt Ltd",
  "registrationNumber": "U55101MH2020PTC123456",
  "jurisdictionCountry": "IN",
  "officialWebsite": "https://urbanbrew.example",
  "documents": [
    {
      "docId": "doc_01JFD9X",
      "docType": "certificate_of_incorporation",
      "originalFilename": "incorporation-cert.pdf",
      "storageKey": "private/verifications/6751a1501b2c3d4e5f6a0010/inc-cert.pdf",
      "uploadedAt": { "$date": "2026-11-26T08:10:00Z" }
    }
  ],
  "status": "verified",
  "reviewedByAdminId": { "$oid": "6751a1001b2c3d4e5f6a0090" },
  "reviewNotes": "Certificate matches corporate registry and official domain DNS verified.",
  "reviewedAt": { "$date": "2026-11-27T11:45:00Z" },
  "createdAt": { "$date": "2026-11-26T08:12:00Z" },
  "updatedAt": { "$date": "2026-11-27T11:45:00Z" }
}
```
