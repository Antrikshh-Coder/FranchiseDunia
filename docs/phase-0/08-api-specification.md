# 08 — REST API Specification: FranchiseDunia

**Document Status:** Phase 0 Draft (Revised)  
**Last Updated:** 2026-12-05  
**Base Prefix:** `/api/v1`  
**Protocol:** REST over HTTPS (`application/json`)

---

## 1. Global Conventions & Standardized Response Envelopes

### 1.1 Access Tier Legend
- **`Public`**: Unauthenticated visitors (`guest`) and logged-in users.
- **`Public (Optional Auth)`**: Public payload returned; if valid Bearer JWT is supplied, adds viewer-specific fields (e.g., `isSaved`, `viewerRegistration`, `virtualJoinUrl` for confirmed registrants).
- **`Refresh Cookie`**: Reads `HttpOnly` `fd_refresh` cookie directly (works even if the 15-minute access JWT has expired).
- **`Auth`**: Valid Bearer JWT required (`registered_user`); `emailVerified` may be `false`.
- **`Auth+EV`**: Valid Bearer JWT + `emailVerified: true` required.
- **`Admin`**: `Auth+EV` + `"admin" in user.roles`.

### 1.2 Standard Response Envelopes (Mandatory Across All Endpoints)

**Success Envelope (Non-Paginated uses `"meta": {}`; Paginated includes pagination fields in `"meta"`):**
```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

**Error Envelope:**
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

### 1.3 Express Route Ordering Rule (Critical Implementation Guardrail)
In every Express router, **static route segments MUST be registered BEFORE dynamic `/:slug` or `/:id` routes** to prevent path shadowing:
- `/api/v1/profiles/me` before `/api/v1/users/:id/profile`
- `/api/v1/opportunities/compare` and `/api/v1/opportunities/mine` before `/api/v1/opportunities/:slug`
- `/api/v1/events/registrations/mine` before `/api/v1/events/:slug`
- `/api/v1/verifications/mine` before `/api/v1/verifications/:id/...`

---

## 2. Health & System

| Method | Endpoint | Purpose | Access | Role / Perm | Request | Success Response (`{ success: true, data, meta }`) | Error Responses (`{ success: false, error }`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Service & DB readiness probe | `Public` | Any | None | `200` `{ success: true, data: { status: "ok", db: "connected" }, meta: {} }` | `503 SERVICE_UNAVAILABLE` |

---

## 3. Module B — Authentication & Onboarding

| Method | Endpoint | Purpose | Access | Role / Perm | Request Body / Query | Success Response (`{ success: true, data, meta }`) | Error Responses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Create account (`roles: ["registered_user"]`) & record terms acceptance | `Public` | Unauthenticated / Any | `{ email, password, fullName, acceptedTerms: true, termsVersion, privacyVersion }` | `201` `{ success: true, data: { user: { id, email, roles: ["registered_user"], emailVerified: false, acceptedTermsAt, acceptedTermsVersion } }, meta: {} }` | `400 VALIDATION_ERROR`, `400 TERMS_NOT_ACCEPTED`, `409 EMAIL_EXISTS`, `429 RATE_LIMITED` |
| `POST` | `/api/v1/auth/verify-email` | Confirm email via single-use token | `Public` | Any | `{ token }` | `200` `{ success: true, data: { emailVerified: true }, meta: {} }` | `400 INVALID_OR_EXPIRED_TOKEN` |
| `POST` | `/api/v1/auth/resend-verification` | Re-send verification email | `Public` | Any | `{ email }` | `200` `{ success: true, data: { sent: true }, meta: {} }` *(generic to prevent enumeration)* | `429 RATE_LIMITED` |
| `POST` | `/api/v1/auth/login` | Authenticate & issue JWT + `fd_refresh` cookie | `Public` | Any | `{ email, password }` | `200` `{ success: true, data: { accessToken, user }, meta: {} }` + `Set-Cookie: fd_refresh` | `401 INVALID_CREDENTIALS`, `403 ACCOUNT_SUSPENDED`, `429 RATE_LIMITED` |
| `POST` | `/api/v1/auth/refresh` | Rotate `fd_refresh` cookie & issue new access JWT | `Refresh Cookie` | Valid refresh cookie | None (`fd_refresh` cookie) | `200` `{ success: true, data: { accessToken }, meta: {} }` + rotated cookie | `401 REFRESH_INVALID_OR_REUSED` |
| `POST` | `/api/v1/auth/logout` | Revoke refresh session & clear cookie (**works even if access JWT is expired**) | `Refresh Cookie` | Cookie holder | None (`fd_refresh` cookie; optional Bearer ignored if expired) | `200` `{ success: true, data: { loggedOut: true }, meta: {} }` + `Clear-Cookie: fd_refresh` | `400 ORIGIN_INVALID`, `500 INTERNAL_ERROR` |
| `POST` | `/api/v1/auth/forgot-password` | Trigger password reset email | `Public` | Any | `{ email }` | `200` `{ success: true, data: { sent: true }, meta: {} }` | `429 RATE_LIMITED` |
| `POST` | `/api/v1/auth/reset-password` | Complete password reset | `Public` | Any | `{ token, newPassword }` | `200` `{ success: true, data: { reset: true }, meta: {} }` | `400 INVALID_OR_EXPIRED_TOKEN`, `400 WEAK_PASSWORD` |
| `POST` | `/api/v1/auth/onboarding` | Select business roles (keeps `registered_user`) & initial profile prefs | `Auth` | `registered_user` | `{ roles: BusinessRole[], country, preferredIndustries?, investmentBudget?: { minMinor, maxMinor, currency, visibility } }` | `200` `{ success: true, data: { user, profile }, meta: {} }` | `403 CANNOT_SELF_ASSIGN_ADMIN`, `400 VALIDATION_ERROR`, `401 UNAUTHORIZED` |

**Concrete Envelope Example (`POST /api/v1/auth/register`):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "6751a1001b2c3d4e5f6a0001",
      "email": "ananya.sharma@example.com",
      "roles": ["registered_user"],
      "emailVerified": false,
      "acceptedTermsAt": "2026-12-05T06:00:00Z",
      "acceptedTermsVersion": "2026-12-01"
    }
  },
  "meta": {}
}
```

**Concrete Error Example (`400 VALIDATION_ERROR`):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "details": [
      { "field": "acceptedTerms", "issue": "Terms of Service acceptance is required." }
    ],
    "requestId": "req_01JFD9001"
  }
}
```

---

## 4. Module C — User Profiles & Organizations

| Method | Endpoint | Purpose | Access | Role / Perm | Request Body / Query | Success Response (`{ success: true, data, meta }`) | Error Responses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/profiles/me` | Fetch own profile, roles & active plan | `Auth` | `registered_user` | None | `200` `{ success: true, data: { user, profile, organizations }, meta: {} }` | `401 UNAUTHORIZED` |
| `PATCH` | `/api/v1/profiles/me` | Update personal profile & budget visibility | `Auth` | `registered_user` | `{ fullName?, headline?, bio?, country?, city?, avatarUrl?, investmentBudget?: { minMinor, maxMinor, currency, visibility }, linkedinUrl? }` | `200` `{ success: true, data: { profile }, meta: {} }` | `400 VALIDATION_ERROR`, `401 UNAUTHORIZED` |
| `PATCH` | `/api/v1/users/me/roles` | Update self-service business roles (`registered_user` preserved) | `Auth` | `registered_user` | `{ roles: BusinessRole[] }` | `200` `{ success: true, data: { roles }, meta: {} }` | `403 CANNOT_SELF_ASSIGN_ADMIN` |
| `GET` | `/api/v1/users/:id/profile` | View member profile (privacy-filtered) | `Auth` | `registered_user` | Param: `id` | `200` `{ success: true, data: { profile, roles, organizations }, meta: {} }` | `401 UNAUTHORIZED`, `404 NOT_FOUND` |
| `POST` | `/api/v1/organizations` | Create single-owner organization (`ownerUserId = req.user.id`) | `Auth+EV` | `franchise_brand` \| `business_owner` \| `event_organiser` \| `entrepreneur` | `{ name, entityType, tagline, description, headquartersCountry, websiteUrl?, logoUrl? }` | `201` `{ success: true, data: { organization }, meta: {} }` | `403 FORBIDDEN_ROLE`, `409 SLUG_CONFLICT` |
| `GET` | `/api/v1/organizations/:slug` | Public organization storefront | `Public` | Any | Param: `slug` | `200` `{ success: true, data: { organization, publishedOpportunitiesCount }, meta: {} }` | `404 NOT_FOUND` |
| `PATCH` | `/api/v1/organizations/:id` | Update organization details | `Auth+EV` | `ownerUserId` or `admin` | Partial org fields (excluding `verificationStatus`) | `200` `{ success: true, data: { organization }, meta: {} }` | `403 NOT_OWNER`, `404 NOT_FOUND` |

---

## 5. Modules D–H & J — Opportunities Marketplace & Discovery

> **Static Routes Registered First:** `/categories`, `/investments/jurisdictions`, `/opportunities/compare`, `/opportunities/mine` MUST be declared before `/opportunities/:slug`.  
> **Monetary Filter Rule:** When `minFinancialMinor` or `maxFinancialMinor` is supplied on `GET /api/v1/opportunities`, `currency` (ISO 4217) is **required** (`400 CURRENCY_REQUIRED_FOR_RANGE`).

| Method | Endpoint | Purpose | Access | Role / Perm | Request Body / Query | Success Response (`{ success: true, data, meta }`) | Error Responses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/categories` | List active categories | `Public` | Any | Query: `activeOnly=true` | `200` `{ success: true, data: { categories: [...] }, meta: {} }` | `500 INTERNAL_ERROR` |
| `GET` | `/api/v1/investments/jurisdictions` | List investment jurisdictions with enabled flags & disclaimers | `Public` | Any | Query: `enabledOnly=true` | `200` `{ success: true, data: { jurisdictions: [...] }, meta: {} }` | `500 INTERNAL_ERROR` |
| `GET` | `/api/v1/opportunities` | Search & filter public listings | `Public` | Any | Query: `q?, type?, category?, country?, currency?, minFinancialMinor?, maxFinancialMinor?, verifiedOnly?, editorialFeaturedOnly?, sort?, page?, limit?` | `200` `{ success: true, data: { items: [...] }, meta: { page, limit, total, totalPages } }` | `400 CURRENCY_REQUIRED_FOR_RANGE`, `400 INVALID_QUERY_PARAMS` |
| `GET` | `/api/v1/opportunities/compare` | Side-by-side comparison (max 4 IDs; preserves each listing's native currency) | `Public` | Any | Query: `ids=id1,id2,id3` | `200` `{ success: true, data: { items: [...] }, meta: {} }` | `400 MAX_4_ITEMS_EXCEEDED` |
| `GET` | `/api/v1/opportunities/mine` | List authenticated user's own listings | `Auth` | `registered_user` | Query: `status?, type?, page?, limit?` | `200` `{ success: true, data: { items: [...] }, meta: { page, limit, total, totalPages } }` | `401 UNAUTHORIZED` |
| `GET` | `/api/v1/opportunities/:slug` | Public listing detail (or confidential teaser; strips `confidentialDocs[].storageKey`) | `Public (Optional Auth)` | Any | Param: `slug` | `200` `{ success: true, data: { opportunity, organization, viewerState?: { isSaved, connectionStatus, confidentialAccessGranted } }, meta: {} }` | `404 NOT_FOUND` |
| `POST` | `/api/v1/opportunities` | Create draft or submit listing | `Auth+EV` | Org `ownerUserId` + matching role + SubQuota (on submit) + Jurisdiction check (if `investment`) | `{ organizationId, opportunityType, categoryId, title, summary, description, country, currency, financialMinMinor, financialMaxMinor, confidentialMode?, mediaUrls?, publicBrochureUrl?, confidentialDocs?, details, submitForReview?: boolean }` | `201` `{ success: true, data: { opportunity }, meta: {} }` | `403 FORBIDDEN_ROLE`, `403 JURISDICTION_NOT_ENABLED`, `403 QUOTA_EXCEEDED`, `400 VALIDATION_ERROR` |
| `PATCH` | `/api/v1/opportunities/:id` | Update own listing | `Auth+EV` | `ownerUserId` or `admin` | Partial opportunity fields (cannot mutate `verificationStatus`, `editorialFeatured`, `paidPromotion`) | `200` `{ success: true, data: { opportunity }, meta: {} }` | `403 NOT_OWNER`, `404 NOT_FOUND`, `409 INVALID_STATE_TRANSITION` |
| `GET` | `/api/v1/opportunities/:id/confidential-docs/:docId` | Get `60s` signed GET URL for private `confidential_doc` | `Auth+EV` | `ownerUserId`, connection w/ `confidentialAccessGranted`, or `admin` | Params: `id`, `docId` | `200` `{ success: true, data: { downloadUrl, expiresInSeconds: 60 }, meta: {} }` | `403 ACCESS_NOT_GRANTED`, `404 NOT_FOUND` |
| `POST` | `/api/v1/opportunities/:id/status` | Transition own listing status (`submit`, `pause`, `resume`, `archive`) | `Auth+EV` | `ownerUserId` | `{ action: "submit" \| "pause" \| "resume" \| "archive" }` | `200` `{ success: true, data: { status }, meta: {} }` | `403 JURISDICTION_NOT_ENABLED`, `403 QUOTA_EXCEEDED`, `409 INVALID_STATE_TRANSITION` |

**Concrete Envelope Example (`GET /api/v1/opportunities?type=franchise&currency=USD&minFinancialMinor=5000000`):**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "6751a2001b2c3d4e5f6a0042",
        "opportunityType": "franchise",
        "title": "Urban Brew Coffee — Master & Single-Unit Franchise",
        "slug": "urban-brew-coffee-franchise",
        "country": "GLOBAL",
        "currency": "USD",
        "financialMinMinor": 7500000,
        "financialMaxMinor": 18000000,
        "verificationStatus": "verified",
        "editorialFeatured": { "isFeatured": true },
        "paidPromotion": { "isSponsored": false }
      }
    ]
  },
  "meta": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
}
```

---

## 6. Module I — Events & Exhibitions (MVP: Free RSVP + External Paid Link)

> **Static Route First:** `/api/v1/events/registrations/mine` MUST be registered before `/api/v1/events/:slug`.

| Method | Endpoint | Purpose | Access | Role / Perm | Request Body / Query | Success Response (`{ success: true, data, meta }`) | Error Responses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/events` | Search & filter published events | `Public` | Any | Query: `q?, format?, ticketingType?, country?, fromDate?, toDate?, category?, page?, limit?` | `200` `{ success: true, data: { items: [...] }, meta: { page, limit, total, totalPages } }` *(always strips `virtualJoinUrl`)* | `400 INVALID_DATE_RANGE` |
| `GET` | `/api/v1/events/registrations/mine` | List user's upcoming & past free RSVPs | `Auth` | `registered_user` | Query: `upcomingOnly?` | `200` `{ success: true, data: { registrations: [...] }, meta: {} }` | `401 UNAUTHORIZED` |
| `GET` | `/api/v1/events/:slug` | Event details (`virtualJoinUrl` projected ONLY to confirmed registrant, `organiserUserId`, or `admin`) | `Public (Optional Auth)` | Any | Param: `slug` | `200` `{ success: true, data: { event, exhibitors, viewerRegistration? }, meta: {} }` | `404 NOT_FOUND` |
| `POST` | `/api/v1/events` | Create event (`free_rsvp` or `external_paid`) | `Auth+EV` | `event_organiser` (org owner) + SubQuota | `{ organizationId, title, summary, description, format, ticketingType, externalRegistrationUrl?, startAt, endAt, timezone, location, virtualJoinUrl?, capacity?, categoryId, submitForReview?: boolean }` | `201` `{ success: true, data: { event }, meta: {} }` | `403 FORBIDDEN_ROLE`, `400 EXTERNAL_URL_REQUIRED`, `400 INVALID_TIME_RANGE` |
| `PATCH` | `/api/v1/events/:id` | Update event details | `Auth+EV` | `organiserUserId` or `admin` | Partial event fields | `200` `{ success: true, data: { event }, meta: {} }` | `403 NOT_OWNER`, `404 NOT_FOUND` |
| `POST` | `/api/v1/events/:id/register` | Native RSVP for `free_rsvp` events (atomic capacity check) | `Auth+EV` | Any verified user | `{ shareProfileWithOrganiser: boolean, attendeeNotes? }` | `201` `{ success: true, data: { registration: { id, passCode, status, shareProfileWithOrganiser } }, meta: {} }` | `400 EXTERNAL_REGISTRATION_REQUIRED` (if `external_paid`), `409 EVENT_FULL`, `409 ALREADY_REGISTERED`, `400 EVENT_ENDED` |
| `DELETE` | `/api/v1/events/:id/register` | Cancel own RSVP | `Auth` | Registrant | Param: `id` | `200` `{ success: true, data: { cancelled: true }, meta: {} }` | `404 REGISTRATION_NOT_FOUND` |
| `GET` | `/api/v1/events/:id/attendees` | List registrants (full profile only if `shareProfileWithOrganiser === true`) | `Auth` | `organiserUserId` or `admin` | Query: `page?, limit?` | `200` `{ success: true, data: { attendees: [...] }, meta: { page, limit, total, totalPages } }` | `403 NOT_OWNER` |

---

## 7. Module K — Saved Opportunities

| Method | Endpoint | Purpose | Access | Role / Perm | Request Body / Query | Success Response (`{ success: true, data, meta }`) | Error Responses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/saved` | List user's saved items | `Auth` | `registered_user` | Query: `targetType?` (`opportunity` \| `event`) | `200` `{ success: true, data: { items: [...] }, meta: {} }` | `401 UNAUTHORIZED` |
| `POST` | `/api/v1/saved` | Bookmark opportunity or event | `Auth` | `registered_user` | `{ targetType: "opportunity" \| "event", targetId }` | `201` `{ success: true, data: { saved: true }, meta: {} }` | `404 TARGET_NOT_FOUND` |
| `DELETE` | `/api/v1/saved/:targetType/:targetId` | Remove bookmark | `Auth` | Owner | Params: `targetType`, `targetId` | `200` `{ success: true, data: { saved: false }, meta: {} }` | `404 NOT_FOUND` |

---

## 8. Module L — Connections & Messaging

| Method | Endpoint | Purpose | Access | Role / Perm | Request Body / Query | Success Response (`{ success: true, data, meta }`) | Error Responses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/connections` | Send structured connection request | `Auth+EV` | Verified user + SubQuota | `{ recipientId, opportunityId?, senderRoleContext, introMessage, statedBudget?: { amountMinor, currency } }` | `201` `{ success: true, data: { connection }, meta: {} }` | `403 QUOTA_EXCEEDED`, `409 DUPLICATE_OR_COOLDOWN`, `400 CANNOT_CONNECT_SELF` |
| `GET` | `/api/v1/connections` | List incoming/outgoing requests | `Auth` | `registered_user` | Query: `direction=incoming\|outgoing`, `status?`, `page?, limit?` | `200` `{ success: true, data: { items: [...] }, meta: { page, limit, total, totalPages } }` | `401 UNAUTHORIZED` |
| `POST` | `/api/v1/connections/:id/respond` | Accept or decline incoming request | `Auth+EV` | Recipient only | `{ decision: "accept" \| "decline", grantConfidentialAccess?: boolean }` | `200` `{ success: true, data: { connection, conversationId? }, meta: {} }` | `403 NOT_RECIPIENT`, `409 ALREADY_RESPONDED` |
| `PATCH` | `/api/v1/connections/:id/confidential-access` | Grant or revoke confidential M&A doc access | `Auth+EV` | Listing owner (recipient) | `{ granted: boolean }` | `200` `{ success: true, data: { confidentialAccessGranted }, meta: {} }` | `403 NOT_OWNER`, `409 CONNECTION_NOT_ACCEPTED` |
| `GET` | `/api/v1/conversations` | List user's active conversations | `Auth` | Participant | Query: `page?, limit?` | `200` `{ success: true, data: { items: [...] }, meta: { page, limit, total, totalPages } }` | `401 UNAUTHORIZED` |
| `GET` | `/api/v1/conversations/:id/messages` | Fetch paginated messages & mark read | `Auth` | Participant | Query: `cursor?, limit?` | `200` `{ success: true, data: { messages: [...] }, meta: { nextCursor } }` | `403 NOT_PARTICIPANT`, `404 NOT_FOUND` |
| `POST` | `/api/v1/conversations/:id/messages` | Send chat message | `Auth+EV` | Participant (not blocked) | `{ body }` | `201` `{ success: true, data: { message }, meta: {} }` | `403 CONVERSATION_BLOCKED`, `429 RATE_LIMITED` |
| `POST` | `/api/v1/conversations/:id/block` | Block/unblock counterparty | `Auth` | Participant | `{ blocked: boolean }` | `200` `{ success: true, data: { isBlocked }, meta: {} }` | `403 NOT_PARTICIPANT` |

---

## 9. Module M — Notifications

| Method | Endpoint | Purpose | Access | Role / Perm | Request Body / Query | Success Response (`{ success: true, data, meta }`) | Error Responses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/notifications` | Fetch notifications & unread count | `Auth` | `registered_user` | Query: `unreadOnly?, page?, limit?` | `200` `{ success: true, data: { items: [...], unreadCount }, meta: { page, limit, total, totalPages } }` | `401 UNAUTHORIZED` |
| `PATCH` | `/api/v1/notifications/:id/read` | Mark single notification read | `Auth` | Owner | Param: `id` | `200` `{ success: true, data: { isRead: true }, meta: {} }` | `404 NOT_FOUND` |
| `POST` | `/api/v1/notifications/read-all` | Mark all unread notifications read | `Auth` | `registered_user` | None | `200` `{ success: true, data: { updatedCount }, meta: {} }` | `401 UNAUTHORIZED` |

---

## 10. Module N — Subscriptions & Configurable Payment Provider (Deferred Pending `OD-08`)

> **Provider Abstraction & Free-Plan Independence:**
> - **Free Plan & Quota Independence:** `GET /api/v1/plans`, `GET /api/v1/subscriptions/me`, Free-tier subscription records (`providerName: "none"`, `providerSubscriptionId: null`), and usage/quota enforcement across listings and connections operate **completely independently** of any external payment provider.
> - **Paid Billing Gating (`503 BILLING_PROVIDER_NOT_CONFIGURED`):** Until `OD-08` is approved and the single selected `PaymentProvider` is configured (`PAYMENT_PROVIDER !== "none"`), `POST /api/v1/subscriptions/checkout` and `POST /api/v1/subscriptions/portal` MUST strictly return `503 BILLING_PROVIDER_NOT_CONFIGURED`. **No stubbed, mock, or fake successful checkout/payment responses may ever be returned.**

| Method | Endpoint | Purpose | Access | Role / Perm | Request Body / Query | Success Response (`{ success: true, data, meta }`) | Error Responses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/plans` | Public subscription plan catalog (works independently of billing provider) | `Public` | Any | None | `200` `{ success: true, data: { plans: [...] }, meta: {} }` | `500 INTERNAL_ERROR` |
| `GET` | `/api/v1/subscriptions/me` | Current active plan (Free or Paid), subscription history, usage & invoices | `Auth` | `registered_user` | None | `200` `{ success: true, data: { activeSubscription, historySummary, usage, recentPayments }, meta: {} }` | `401 UNAUTHORIZED` |
| `POST` | `/api/v1/subscriptions/checkout` | Create hosted Checkout Session via configured `PaymentProvider` | `Auth+EV` | `registered_user` | `{ planCode, billingInterval: "monthly" \| "annual" }` | `200` `{ success: true, data: { providerName, checkoutUrl }, meta: {} }` *(only when `OD-08` provider is configured)* | `503 BILLING_PROVIDER_NOT_CONFIGURED`, `400 INVALID_PLAN`, `409 ALREADY_ON_PLAN` |
| `POST` | `/api/v1/subscriptions/portal` | Create Customer Billing Portal URL via configured `PaymentProvider` | `Auth` | Active paid billing customer | None | `200` `{ success: true, data: { providerName, portalUrl }, meta: {} }` *(only when `OD-08` provider is configured)* | `503 BILLING_PROVIDER_NOT_CONFIGURED`, `404 NO_BILLING_CUSTOMER` |
| `POST` | `/api/v1/webhooks/payments/:provider` | Receive signed lifecycle webhooks from configured `PaymentProvider` | `Webhook Signature` | Cryptographic signature verified | Raw provider event payload | `200` `{ success: true, data: { received: true, idempotentDuplicate: false }, meta: {} }` | `503 BILLING_PROVIDER_NOT_CONFIGURED`, `400 INVALID_SIGNATURE`, `404 UNKNOWN_PROVIDER` |

---

## 11. Uploads & Module O — Business Verification

> **Standardized Upload Purposes:** `purpose` MUST be one of `public_media`, `verification_doc`, or `confidential_doc`.  
> **Static Route First:** `/api/v1/verifications/mine` MUST be registered before `/api/v1/verifications/:id/...`.

| Method | Endpoint | Purpose | Access | Role / Perm | Request Body / Query | Success Response (`{ success: true, data, meta }`) | Error Responses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/uploads/presign` | Generate presigned PUT URL for public/private bucket | `Auth+EV` | Role allowed for `purpose` | `{ purpose: "public_media" \| "verification_doc" \| "confidential_doc", filename, mimeType, sizeBytes }` | `200` `{ success: true, data: { purpose, uploadUrl, storageKey?, publicUrl? }, meta: {} }` | `400 UNSUPPORTED_FILE_TYPE`, `400 FILE_TOO_LARGE`, `403 FORBIDDEN_ROLE` |
| `POST` | `/api/v1/verifications` | Submit business verification request | `Auth+EV` | Org/Listing `ownerUserId` | `{ targetType: "organization" \| "opportunity", targetId, legalEntityName, registrationNumber, jurisdictionCountry, officialWebsite, documents: [{ docType, originalFilename, storageKey }] }` | `201` `{ success: true, data: { verificationRequest }, meta: {} }` | `403 NOT_OWNER`, `409 VERIFICATION_ALREADY_PENDING` |
| `GET` | `/api/v1/verifications/mine` | View user's verification submissions (omits raw `storageKey` if desired or returns doc IDs) | `Auth` | `registered_user` | None | `200` `{ success: true, data: { requests: [...] }, meta: {} }` | `401 UNAUTHORIZED` |
| `GET` | `/api/v1/verifications/:id/documents/:docId` | Get `60s` signed GET URL for private `verification_doc` | `Auth+EV` | Submitting owner or `admin` | Params: `id`, `docId` | `200` `{ success: true, data: { downloadUrl, expiresInSeconds: 60 }, meta: {} }` *(writes audit log if admin)* | `403 FORBIDDEN`, `404 NOT_FOUND` |

---

## 12. Modules P & Q — Reporting, Moderation, Editorial Curation, Jurisdictions & Admin

| Method | Endpoint | Purpose | Access | Role / Perm | Request Body / Query | Success Response (`{ success: true, data, meta }`) | Error Responses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/reports` | Report suspicious listing, event, org, user, or message | `Auth+EV` | `registered_user` | `{ targetType, targetId, reasonCategory, details }` | `201` `{ success: true, data: { reportId, status: "open" }, meta: {} }` | `409 ALREADY_REPORTED_OPEN`, `404 TARGET_NOT_FOUND` |
| `GET` | `/api/v1/admin/overview` | Pending queue metrics for admin dashboard | `Admin` | `admin` | None | `200` `{ success: true, data: { pendingVerifications, pendingListings, pendingEvents, openReports }, meta: {} }` | `403 FORBIDDEN_ROLE` |
| `GET` | `/api/v1/admin/verifications` | List verification queue | `Admin` | `admin` | Query: `status?, page?, limit?` | `200` `{ success: true, data: { items: [...] }, meta: { page, limit, total, totalPages } }` | `403 FORBIDDEN_ROLE` |
| `POST` | `/api/v1/admin/verifications/:id/decision` | Approve, reject, require resubmission, or revoke verification | `Admin` | `admin` | `{ decision: "verified" \| "rejected" \| "resubmission_required" \| "revoked", reviewNotes?, rejectionReason? }` | `200` `{ success: true, data: { verificationRequest }, meta: {} }` | `400 REASON_REQUIRED`, `409 INVALID_STATE_TRANSITION` |
| `GET` | `/api/v1/admin/listings` | Moderation queue for opportunities | `Admin` | `admin` | Query: `status?, type?, page?, limit?` | `200` `{ success: true, data: { items: [...] }, meta: { page, limit, total, totalPages } }` | `403 FORBIDDEN_ROLE` |
| `POST` | `/api/v1/admin/listings/:id/decision` | Publish, reject, or pause listing (checks `investment_jurisdictions` if `investment`) | `Admin` | `admin` | `{ decision: "published" \| "rejected" \| "paused", moderationNotes? }` | `200` `{ success: true, data: { opportunity }, meta: {} }` | `400 REASON_REQUIRED`, `403 JURISDICTION_NOT_ENABLED` |
| `POST` | `/api/v1/admin/listings/:id/editorial-feature` | Set or clear **MVP non-paid editorial featuring** (never alters `verificationStatus` or `paidPromotion`) | `Admin` | `admin` | `{ isFeatured: boolean, featuredUntil?: string \| null, reason: string }` | `200` `{ success: true, data: { editorialFeatured }, meta: {} }` | `400 LISTING_NOT_PUBLISHED`, `403 FORBIDDEN_ROLE` |
| `GET` | `/api/v1/admin/events` | Moderation queue for events | `Admin` | `admin` | Query: `status?, format?, page?, limit?` | `200` `{ success: true, data: { items: [...] }, meta: { page, limit, total, totalPages } }` | `403 FORBIDDEN_ROLE` |
| `POST` | `/api/v1/admin/events/:id/decision` | Publish, reject, or cancel event | `Admin` | `admin` | `{ decision: "published" \| "rejected" \| "cancelled", moderationNotes? }` | `200` `{ success: true, data: { event }, meta: {} }` | `400 REASON_REQUIRED` |
| `GET` | `/api/v1/admin/investment-jurisdictions` | List all configured jurisdictions & legal approval metadata | `Admin` | `admin` | None | `200` `{ success: true, data: { jurisdictions: [...] }, meta: {} }` *(omits raw `legalApprovalDocStorageKey`)* | `403 FORBIDDEN_ROLE` |
| `PUT` | `/api/v1/admin/investment-jurisdictions/:countryCode` | Enable/disable investment publishing (default `false`; requires independent legal approval evidence; **writes immutable `admin_activity_logs`**) | `Admin` | `admin` | `{ countryName, isPublishingEnabled, legalApprovalRef?, approvedByLegalCounsel?, legalCounselEmail?, legalApprovalDocStorageKey?, legalApprovedAt?, requiredDisclaimers, changeReason }` | `200` `{ success: true, data: { jurisdiction }, meta: {} }` | `400 LEGAL_APPROVAL_REQUIRED`, `403 CANNOT_SELF_CERTIFY_LEGAL_APPROVAL`, `403 FORBIDDEN_ROLE` |
| `GET` | `/api/v1/admin/investment-jurisdictions/:countryCode/approval-doc` | Get `60s` signed GET URL for retained private legal approval memo (**writes immutable `admin_activity_logs`**) | `Admin` | `admin` | Param: `countryCode` | `200` `{ success: true, data: { downloadUrl, expiresInSeconds: 60 }, meta: {} }` | `403 FORBIDDEN_ROLE`, `404 NOT_FOUND` |
| `GET` | `/api/v1/admin/reports` | List user abuse/fraud reports | `Admin` | `admin` | Query: `status?, page?, limit?` | `200` `{ success: true, data: { items: [...] }, meta: { page, limit, total, totalPages } }` | `403 FORBIDDEN_ROLE` |
| `POST` | `/api/v1/admin/reports/:id/resolve` | Resolve report & optionally apply enforcement action | `Admin` | `admin` | `{ status: "resolved_action_taken" \| "dismissed", resolutionNotes, enforcementAction?: "none" \| "unpublish_target" \| "suspend_user" \| "revoke_verification" }` | `200` `{ success: true, data: { report }, meta: {} }` | `400 NOTES_REQUIRED` |
| `GET` | `/api/v1/admin/users` | Search platform users | `Admin` | `admin` | Query: `q?, role?, accountStatus?, page?, limit?` | `200` `{ success: true, data: { items: [...] }, meta: { page, limit, total, totalPages } }` | `403 FORBIDDEN_ROLE` |
| `POST` | `/api/v1/admin/users/:id/status` | Suspend or reactivate user account | `Admin` | `admin` | `{ accountStatus: "active" \| "suspended", reason }` | `200` `{ success: true, data: { user }, meta: {} }` | `400 CANNOT_SUSPEND_SELF` |
| `POST` | `/api/v1/admin/categories` | Create/update opportunity category | `Admin` | `admin` | `{ name, slug, iconKey, description, isActive, sortOrder }` | `201` `{ success: true, data: { category }, meta: {} }` | `409 SLUG_EXISTS` |
| `GET` | `/api/v1/admin/audit-logs` | Read immutable admin activity log | `Admin` | `admin` | Query: `adminUserId?, action?, targetType?, page?, limit?` | `200` `{ success: true, data: { items: [...] }, meta: { page, limit, total, totalPages } }` | `403 FORBIDDEN_ROLE` |
