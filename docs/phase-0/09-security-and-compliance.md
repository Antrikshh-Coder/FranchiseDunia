# 09 — Security & Compliance Plan: FranchiseDunia

**Document Status:** Phase 0 Draft  
**Last Updated:** 2026-12-05  
**Scope:** Application security controls (OWASP Top 10), authentication/session hardening, private business document protection, financial/investment compliance boundaries, and cross-border legal review checklist.

---

## 1. Security Architecture & OWASP Top 10 Alignment

| OWASP Top 10 Risk | FranchiseDunia Mitigation Strategy |
| :--- | :--- |
| **A01: Broken Access Control** | Deny-by-default Express middlewares (`requireAuth`, `requireEmailVerified`, `requireRoles`, `requireResourceAccess`); strict IDOR checks verifying `ownerUserId` / `participantIds` / `admin` on every resource fetch and mutation; server-side projection stripping private fields (`virtualJoinUrl`, `registrationNumber`, `confidentialDocs[].storageKey`). |
| **A02: Cryptographic Failures** | TLS 1.2+/HTTPS enforced end-to-end; `argon2id` password hashing; SHA-256 hashed refresh/verification tokens at rest; encrypted-at-rest MongoDB Atlas & S3/R2 buckets; zero cardholder data stored (delegated to configured `PaymentProvider`). |
| **A03: Injection (NoSQL / XSS)** | Strict Zod validation schemas on all `body`/`query`/`params` rejecting unexpected operators (`$gt`, `$where`, `$regex` injection); Mongoose `sanitizeFilter` / parameterized queries; React automatic JSX escaping + strict `Content-Security-Policy` headers; sanitize any rich-text/markdown or restrict to plain text. |
| **A04: Insecure Design** | Strict independence between **Admin Verification (`verificationStatus`)**, **MVP Editorial Featuring (`editorialFeatured`)**, **Phase 5 Paid Promotion (`paidPromotion`)**, and **Moderation (`status`)**; investment jurisdiction allowlist disabled by default; atomic MongoDB `$inc` guards for event capacities; connection request cooldowns and quotas. |
| **A05: Security Misconfiguration** | `helmet` security headers (`CSP`, `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`); `app.disable('x-powered-by')`; fail-fast `env.ts` boot validation; production stack traces suppressed. |
| **A06: Vulnerable & Outdated Components** | GitHub Dependabot alerts, `npm audit` CI gate, pinned lockfiles, minimal supporting dependency footprint. |
| **A07: Identification & Auth Failures** | Short-lived JWTs (`15m`) stored in memory; `HttpOnly; Secure; SameSite=Lax` refresh cookies with single-use rotation & reuse detection; strict per-IP & per-account rate limiting on `/login`, `/register`, `/forgot-password`; uniform non-enumerating auth responses. |
| **A08: Software & Data Integrity Failures** | Mandatory `PaymentProvider` webhook cryptographic signature verification using raw body + `(providerName, providerEventId)` uniqueness check; CI/CD branch protection and signed container/deployment artifacts. |
| **A09: Security Logging & Monitoring Failures** | Structured JSON logging (`pino`) with secret/PII redaction + immutable `admin_activity_logs` recording all approvals, rejections, suspensions, and private document accesses. |
| **A10: Server-Side Request Forgery (SSRF)** | Server never fetches arbitrary user-supplied URLs (e.g., `websiteUrl` or `linkedinUrl` are validated as `https://` strings and rendered safely with `rel="noopener noreferrer nofollow"`, never fetched by backend scrapers without strict egress allowlists). |

---

## 2. Authentication, Session & Cookie Hardening

- **Password Policy:** Minimum 10 characters (supporting passphrases up to 128 chars), checked against breached-password rules if available, hashed with `argon2id` (`memoryCost >= 65536 KiB`, `timeCost >= 3`).
- **Token Storage Boundary:**
  - Access JWT (`15m`) kept **only in client memory** (React state/context) — never written to `localStorage` or `sessionStorage`.
  - Refresh token (`7–30 days`) stored as an opaque `HttpOnly`, `Secure`, `SameSite=Lax` cookie scoped to `/api/v1/auth` path, backed by SHA-256 hash in `refresh_tokens`.
- **CSRF Protection:** Because state-changing business endpoints use `Authorization: Bearer <token>` headers (not cookies), CSRF cannot forge Bearer calls. On cookie-reading endpoints (`/auth/refresh`, `/auth/logout`), enforce `SameSite=Lax`, verify `Origin`/`Referer` header against `CORS_ORIGINS`, and require a custom header (e.g., `X-Requested-With: FranchiseDunia`) or POST-only semantics.
- **Terms & Privacy Auditability:** Account registration requires explicit Terms of Service & Privacy Policy acceptance and persists `acceptedTermsAt`, `acceptedTermsVersion`, and `acceptedPrivacyVersion` on the `users` document.
- **Expired-Access Logout Resilience:** `POST /api/v1/auth/logout` validates the `fd_refresh` cookie and `Origin`/`Referer` directly so users can revoke their session even if their 15-minute access token has expired.
- **CORS Policy:** Explicit origin allowlist from `CORS_ORIGINS` env variable (`credentials: true`), never wildcard `*` when credentials are enabled.

---

## 3. Input Validation, Rate Limiting & Abuse Controls

- **Request Size Limits:** `express.json({ limit: '1mb' })` (large media bypasses Express via direct presigned uploads).
- **Rate Limiting Tiers (Backed by Redis/memory store per instance; Redis recommended for multi-instance production):**
  - Global public API: e.g., `120 req / min / IP`
  - Auth sensitive endpoints (`/login`, `/register`, `/forgot-password`, `/resend-verification`): strict `5–10 req / 15 min / IP` + progressive backoff
  - Connection requests & messaging: per-user burst limits + subscription-tier monthly quotas
  - Presigned upload URLs: `20 req / 10 min / user`

---

## 4. Secure File Uploads & Private Business Document Protection

1. **Two Isolated Buckets & Three Standardized Purposes:**
   - **Public Media Bucket (`public_media`, CDN-backed):** Brand logos, user avatars, public listing/event photos, public marketing brochures.
   - **Private Vault Bucket (`verification_doc` & `confidential_doc`, Block All Public Access):** Business registration certificates, tax IDs, franchise authorization letters, confidential business-for-sale financial statements. Private `storageKey` values are never exposed on public APIs.
2. **Upload Guardrails:**
   - Server validates `purpose` (`public_media` | `verification_doc` | `confidential_doc`), authorized role, `mimeType` (`image/jpeg`, `image/png`, `image/webp`, `application/pdf` for `public_media`; `application/pdf`, `image/jpeg`, `image/png` for private docs — **no SVG** anywhere due to embedded XSS script risks!), file extension, and `sizeBytes` (`<= 10 MB` images, `<= 15 MB` `public_media` PDFs / `verification_doc`, `<= 20 MB` `confidential_doc`) before issuing a short-lived presigned `PUT` URL.
   - Force `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff` on document downloads so browsers never execute uploaded files inline.
   - **Recommended Post-MVP / Pre-Scale Control:** Asynchronous malware/antivirus scanning (e.g., ClamAV / cloud bucket scanner) quarantining uploads before marking them `clean`.
3. **Access Control on Private Documents:**
   - Only the submitting **Owner** or an **Administrator** (for verification docs), or a **Seller-authorized Buyer** (for confidential M&A docs where `connection.confidentialAccessGranted === true`), may request a `60-second` presigned `GET` URL.
   - Every admin view of a verification document writes a `VERIFICATION_DOC_VIEWED` record into `admin_activity_logs`.

---

## 5. Audit Logs, Data Privacy & Moderation

- **Immutable Admin Audit Trail (`admin_activity_logs`):** Captures `adminUserId`, `action`, `targetType`, `targetId`, `reason`, `metadata`, `ipAddress`, and `createdAt`. No API endpoints exist to update or delete audit logs.
- **Privacy & Global Data Rights:**
  - Data minimization: collect only fields required for business networking and verification.
  - Personal contact details (`email`, phone) are never scraped or shown publicly on guest-browsable pages.
  - Self-service privacy controls: `investmentBudget.visibility`, event `shareProfileWithOrganiser` opt-in, and account deletion/export workflows (required under GDPR/UK GDPR/CCPA/India DPDP Act—see Section 7).
- **Reporting & Moderation:** Users can flag fraudulent listings, impersonation, misleading financials, or abusive messages (`POST /api/v1/reports`). Admins can unpublish listings, revoke `Verified` badges, and suspend accounts with mandatory documented reasons.

---

## 6. Financial, Investment Jurisdiction & Promotion Compliance Boundaries

These rules are **mandatory** across UI copy, API responses, and marketing:

1. **Verified ≠ Investment Guarantee or Endorsement:**
   - Platform badges and tooltips MUST explicitly clarify that **`Verified` indicates only that an administrator reviewed submitted business identity/registration documentation at a point in time**.
   - FranchiseDunia does **NOT** audit financial statements, guarantee profitability, endorse any brand or investment, or replace independent legal/financial due diligence.
2. **Non-Authorisation / Non-Broker / Non-Advisory Positioning:**
   - FranchiseDunia **does NOT claim to be legally authorised to facilitate investments** and disclaims status as a registered broker-dealer, investment advisor, crowdfunding portal, or escrow agent. All transactions, franchise agreements, share purchases, and JV contracts happen off-platform under independent legal counsel; **zero in-platform investment transactions, escrow, or securities settlement occur**.
3. **Investment Jurisdiction Allowlist (Disabled by Default & Anti-Self-Certification):**
   - Publishing `investment` opportunities is **disabled by default globally** (`investment_jurisdictions.isPublishingEnabled: false`).
   - No `investment` listing may be published in an unapproved jurisdiction, and every `investment` listing requires mandatory administrator moderation.
   - Only authorized `admin` users may enable or disable a jurisdiction, and **the enabling administrator cannot self-certify legal approval** (`adminUser.email !== legalCounselEmail`; independent legal counsel approval is mandatory).
   - Enabling any jurisdiction requires documented legal counsel approval (`legalApprovalRef`, `approvedByLegalCounsel`, `legalCounselEmail`, `legalApprovedAt`) AND secure private-vault retention of the signed legal memo (`legalApprovalDocStorageKey`).
   - Every jurisdiction creation, enable, disable, or disclaimer change MUST write an immutable `admin_activity_logs` record, and public investment pages MUST display jurisdiction-specific risk disclaimers.
4. **Strict Separation of Verification, Editorial Featuring & Paid Promotion:**
   - Subscribing to a paid plan or future Phase 5 paid promotion (`paidPromotion.isSponsored`) MUST NEVER grant or influence `verificationStatus: "verified"` or MVP `editorialFeatured.isFeatured`.
   - MVP `Featured` (admin editorial curation) and Phase 5 `Sponsored` (paid) labels MUST remain visually and semantically separate from the `Verified` trust badge.

---

## 7. Jurisdiction-Specific Legal Review Checklist (Pre-Launch Blockers)

Because FranchiseDunia targets a **global market from day one**, qualified legal counsel in target launch jurisdictions MUST review the following before public commercial launch:

1. **Franchise Disclosure Laws (US FTC Franchise Rule, EU, Australia Franchising Code, Canada provinces, etc.):**
   - Does hosting franchise investment ranges, fee summaries, or downloadable brochures constitute an "offer to sell a franchise" requiring specific jurisdictional disclaimers or FDD delivery warnings?
2. **Securities & Investment Solicitation Laws (US SEC Reg D / Broker-Dealer rules, UK FCA financial promotion rules, India SEBI, EU MiFID II / ECSPR):**
   - For Module H (`Investment Opportunities`), what wording, investor self-certification gates, or country-level visibility restrictions are required so FranchiseDunia does not inadvertently trigger unauthorized financial promotion or unregistered broker-dealer liability?
3. **Business Brokerage Licensing:**
   - Do any jurisdictions (e.g., specific US states) require disclaimers clarifying FranchiseDunia is an online advertising/networking venue rather than a licensed business broker?
4. **Cross-Border Data Protection & Localization (GDPR, UK GDPR, CCPA/CPRA, India DPDP Act):**
   - Required Data Processing Agreements (DPAs), cookie consent banner implementation (especially for analytics/payment-provider cookies), data retention schedules for verification documents and closed accounts, and cross-border transfer mechanisms (SCCs).
5. **Payment, Tax & Invoicing Compliance:**
   - Automated VAT/GST/sales tax calculation on SaaS subscriptions across customer countries (dependent on final `OD-08` payment provider selection).
6. **Sanctions & AML Screening:**
   - Geographic restrictions (OFAC / EU / UK sanctions lists) for accepting paid subscriptions or listing entities from restricted jurisdictions.
