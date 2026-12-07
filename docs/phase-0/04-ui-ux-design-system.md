# 04 — UI/UX Design System: FranchiseDunia

**Document Status:** Phase 0 Draft  
**Last Updated:** 2026-12-05  
**Scope:** Visual identity, color palette (with HEX codes), typography, spacing & grid system, elevation/glassmorphism tokens, Tailwind CSS mapping, and full component inventory.

---

## 1. Design Philosophy & Visual Identity

FranchiseDunia combines the **credibility of institutional finance and global commerce** with the **clarity and depth of modern spatial web UI**. Inspired by the visual direction:

- **Palette Anchor:** Crisp arctic whites, soft silver-blue atmospheric grays, deep authoritative navy typography, and electric royal-blue interactive accents.
- **Signature Surfaces:** Refined **glassmorphism** (translucent frosted panels with subtle 1px luminous borders) layered cleanly over calm light-mode surfaces—never sacrificing text legibility or WCAG AA contrast.
- **Data Honesty & Accessibility First:** Every card, badge, and CTA prioritizes clarity, keyboard navigability, WCAG 2.1 AA contrast (`>= 4.5:1` for body text, `>= 3:1` for large text/UI controls), and `prefers-reduced-motion` support.

---

## 2. Color Palette (with HEX Codes)

### 2.1 Brand & Accent Colors

| Token Name | HEX | Usage |
| :--- | :--- | :--- |
| `--color-navy-950` | `#071530` | Deepest footer backgrounds, high-contrast dark surfaces, 3D backdrop base |
| `--color-navy-900` | `#0B1F44` | Primary display headlines, primary typography on light backgrounds |
| `--color-navy-800` | `#122D5E` | Secondary headings, primary dark button hover/base |
| `--color-royal-600` | `#0F4EC7` | Primary solid CTA fill (`Explore Opportunities`), active nav states |
| `--color-electric-500` | `#1D7AFC` | Signature electric blue accent (`Future.` highlight, active rings, links) |
| `--color-electric-400` | `#4DA3FF` | 3D orbital connection lines, dark-glass card icon highlights |
| `--color-cyan-300` | `#7DD3FC` | Subtle atmospheric glow, globe rim illumination |

### 2.2 Neutrals & Atmospheric Surfaces

| Token Name | HEX | Usage |
| :--- | :--- | :--- |
| `--color-white` | `#FFFFFF` | Primary card surfaces, elevated modals, text on dark navy |
| `--color-ice-50` | `#F4F8FD` | Primary page background below the fold |
| `--color-ice-100` | `#E8F0FB` | Soft silver-blue hero atmosphere gradient start, subtle section bands |
| `--color-slate-200` | `#D1DDF0` | Card borders, dividers, input borders |
| `--color-slate-400` | `#8496B3` | Muted placeholders, subtle metadata icons |
| `--color-slate-600` | `#475A78` | Secondary body copy, card descriptions (passes AA on `#FFFFFF` & `#F4F8FD`) |
| `--color-slate-800` | `#1E3254` | Form labels, table body text |

### 2.3 Semantic & Trust Status Colors

| Token Name | HEX | Background Tint HEX | Usage |
| :--- | :--- | :--- | :--- |
| `--color-verified-600` | `#047857` | `#ECFDF5` | Admin-approved `Verified` badge & checkmark |
| `--color-info-600` | `#1D4ED8` | `#EFF6FF` | Informational banners, `Featured` (Sponsored) label |
| `--color-warning-600` | `#B45309` | `#FFFBEB` | `Pending Review` status, financial risk disclaimers |
| `--color-danger-600` | `#DC2626` | `#FEF2F2` | `Rejected` / `Revoked` status, destructive actions, validation errors |
| `--color-neutral-600` | `#475569` | `#F1F5F9` | `Draft` / `Unverified` / `Paused` status pills |

### 2.4 Glassmorphism Surface Tokens

| Surface Variant | Background RGBA / Fill | Border | Backdrop Blur | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Light Glass Pill / Nav** | `rgba(255, 255, 255, 0.78)` | `1px solid rgba(255, 255, 255, 0.9)` | `blur(16px)` | Top floating navigation bar, category dock, hero ecosystem badge |
| **Dark Translucent Hero Card** | `rgba(11, 31, 68, 0.72)` | `1px solid rgba(125, 211, 252, 0.35)` | `blur(14px)` | 4 floating opportunity cards orbiting the 3D globe |
| **Elevated Content Card** | `#FFFFFF` | `1px solid #D9E4F5` | `none` | Marketplace opportunity cards, event cards, pricing cards (maximum readability) |

> **Accessibility Rule:** Text inside dark-translucent hero cards (`rgba(11, 31, 68, 0.72)`) MUST use `#FFFFFF` for titles and `#DCE8FA` for subtitles to ensure `>= 7:1` contrast regardless of what part of the 3D globe moves behind them.

---

## 3. Typography System

### 3.1 Font Families (Loaded via `next/font/google` for Zero Layout Shift)

| Role | Font Family | Fallback Stack | Weights | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **Display & Headings** | `Plus Jakarta Sans` | `Inter, system-ui, sans-serif` | `600`, `700`, `800` | Crisp geometric modernity that matches the reference hero typography cleanly |
| **Body & UI Controls** | `Inter` | `system-ui, -apple-system, sans-serif` | `400`, `500`, `600` | Exceptional legibility in dense financial tables, filters, and messaging threads |
| **Numeric / Financial Data** | `JetBrains Mono` (or `Inter` with `tabular-nums`) | `monospace` | `500`, `600` | Aligns currency figures, royalties, EBITDA, and comparison columns cleanly |

### 3.2 Type Scale (Responsive Desktop → Mobile)

| Token | Desktop Size / Line Height | Mobile Size / Line Height | Weight | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-hero` | `56px / 62px` (`3.5rem`) | `34px / 40px` (`2.125rem`) | `800` | `-0.025em` | Hero `<h1>` ("Discover Opportunities. Build Your Future.") |
| `h1` | `40px / 48px` (`2.5rem`) | `28px / 34px` (`1.75rem`) | `700` | `-0.02em` | Section & marketplace page titles |
| `h2` | `30px / 38px` (`1.875rem`) | `24px / 30px` (`1.5rem`) | `700` | `-0.015em` | Landing page section headings |
| `h3` | `22px / 28px` (`1.375rem`) | `19px / 25px` (`1.1875rem`) | `600` | `-0.01em` | Card group titles, modal titles, dashboard panels |
| `h4` | `18px / 24px` (`1.125rem`) | `17px / 23px` | `600` | `0` | Card titles, table headers |
| `body-lg` | `18px / 28px` (`1.125rem`) | `16px / 25px` (`1rem`) | `400` | `0` | Hero subtitle, section lead paragraphs |
| `body-md` | `15px / 23px` (`0.9375rem`) | `15px / 23px` | `400` | `0` | Standard body copy, descriptions, chat messages |
| `body-sm` | `13px / 19px` (`0.8125rem`) | `13px / 19px` | `500` | `0` | Metadata, filter labels, card badges, disclaimers |
| `caption` | `12px / 16px` (`0.75rem`) | `12px / 16px` | `500` | `0.01em` | Legal footers, timestamps, helper text |

---

## 4. Spacing, Layout Grid & Radii

### 4.1 Spacing Scale (4px / 8px Base Unit)

| Token | Value | Primary Usage |
| :--- | :--- | :--- |
| `space-1` | `4px` | Icon-to-label tight gaps, badge padding |
| `space-2` | `8px` | Inline button gaps, compact list spacing |
| `space-3` | `12px` | Input internal vertical padding, chip gaps |
| `space-4` | `16px` | Standard element spacing, mobile page gutter |
| `space-6` | `24px` | Card internal padding, grid column gaps |
| `space-8` | `32px` | Desktop container horizontal gutter, card group spacing |
| `space-12` | `48px` | Subsection vertical separation |
| `space-16` | `64px` | Section padding (mobile) |
| `space-24` | `96px` | Section padding (desktop) |

### 4.2 Responsive Breakpoints & Container Widths

| Breakpoint | Min Width | Target Devices | Grid Columns | Container Max Width |
| :--- | :--- | :--- | :--- | :--- |
| `xs` (default) | `0px` | Mobile phones | `4 cols` (`16px` gutter) | `100%` (`px-4`) |
| `sm` | `640px` | Large phones | `4 cols` (`20px` gutter) | `640px` |
| `md` | `768px` | Tablets (portrait) | `8 cols` (`24px` gutter) | `768px` |
| `lg` | `1024px` | Tablets (landscape), small laptops | `12 cols` (`24px` gutter) | `1024px` |
| `xl` | `1280px` | Standard desktop | `12 cols` (`24px` gutter) | `1280px` |
| `2xl` | `1536px` | Large desktop monitors | `12 cols` (`28px` gutter) | `1360px` (capped for readability) |

### 4.3 Border Radius & Elevation

| Token | Value | Usage |
| :--- | :--- | :--- |
| `radius-sm` | `8px` | Form inputs, small status tags, dropdown items |
| `radius-md` | `12px` | Standard buttons, compact cards, table containers |
| `radius-lg` | `16px` | Opportunity cards, event cards, dashboard panels |
| `radius-xl` | `24px` | Glassmorphism category dock, featured hero containers |
| `radius-pill` | `9999px` | Top floating nav, primary/secondary CTA pills, filter chips |

**Shadows:**
- `shadow-glass`: `0 12px 36px -8px rgba(7, 21, 48, 0.14), 0 2px 6px rgba(7, 21, 48, 0.06)`
- `shadow-card`: `0 4px 20px -2px rgba(11, 31, 68, 0.06), 0 1px 3px rgba(11, 31, 68, 0.04)`
- `shadow-card-hover`: `0 16px 36px -6px rgba(15, 78, 199, 0.14), 0 4px 12px rgba(11, 31, 68, 0.06)`

---

## 5. Component Inventory

All UI components are implemented in React + TypeScript + Tailwind CSS (recommended supporting primitives: `lucide-react` for crisp vector icons and accessible headless primitives such as Radix UI / shadcn-style local components for dialogs, dropdowns, tabs, and tooltips—keeping full ownership of markup).

### 5.1 Navigation & Chrome
1. **`Navbar` (Floating Glass Top Bar):** Brand logo + centered pill navigation (`Home`, `Opportunities` dropdown, `Events`, `Network` dropdown, `About`, `Pricing`) + search trigger, `Login`, `Get Started` (or authenticated User Avatar + Notification Bell + Dashboard link). Collapses into accessible slide-over drawer below `lg`.
2. **`DashboardSidebar`:** Collapsible left rail for `/dashboard/*` and `/admin/*` with active role badges and queue count badges.
3. **`Footer`:** Deep navy (`#071530`) multi-column footer with platform links, category shortcuts, legal links, and persistent **Investment & Financial Non-Guarantee Disclaimer**.

### 5.2 Trust, Status & Badges
4. **`VerifiedBadge`:** Green shield/checkmark pill (`Verified`) with accessible hover/click popover explaining admin verification scope and non-endorsement disclaimer.
5. **`EditorialFeaturedBadge`:** Clear `Featured` pill (blue-indigo `#1D4ED8` / `#EFF6FF`) indicating **MVP administrator-curated editorial selection**—strictly non-paid and independent of `VerifiedBadge`.
6. **`SponsoredTag` (Phase 5 Deferred):** Neutral-amber/slate `Sponsored` tag reserved strictly for future Phase 5 paid promotion, visually distinct from both `VerifiedBadge` and `EditorialFeaturedBadge`.
7. **`StatusPill`:** Consistent pill for listing/verification/connection states (`Draft`, `Pending Review`, `Published`, `Verified`, `Rejected`, `Resubmission Required`, `Revoked`, `Paused`, `Suspended`).
8. **`ComplianceBanner`:** Amber/blue contextual notice rendered on Investment, Franchise, and Business-for-Sale pages stating figures are user-submitted, investment opportunities are disabled outside legally cleared jurisdictions, and FranchiseDunia does not provide financial advice or facilitate securities transactions.

### 5.3 Marketplace & Discovery Cards
9. **`OpportunityCard`:** Cover image/logo, category badge, `VerifiedBadge` (if `verificationStatus === "verified"`), `EditorialFeaturedBadge` (if `editorialFeatured.isFeatured`), `SponsoredTag` (Phase 5 only), title (or confidential teaser headline), country/region pill, key financial metric pair formatted from integer minor units (`*Minor`) + native ISO 4217 `currency` (`Intl.NumberFormat`), short summary, Save bookmark icon button, and `View Details` action.
10. **`EventCard`:** Banner thumbnail, format pill (`In-Person` / `Virtual` / `Hybrid`), ticketing pill (`Free RSVP` or `External Registration`), date/time in viewer's local timezone + event timezone, venue/city, organiser name + verification badge, remaining spots indicator (for `free_rsvp`), `Register` / `Register Externally` CTA.
11. **`ComparisonTable`:** Sticky-header side-by-side matrix comparing up to 4 franchise listings across investment, liquid capital, royalty (`royaltyBps` formatted as `X.XX%`), territories, and verification status (always showing each listing's native currency explicitly—never silently equating different currencies).
12. **`FilterBar` & `FacetDrawer`:** Desktop sticky sidebar / top facet bar + mobile slide-up filter drawer with required `Currency` selector when filtering by numeric investment range, active removable filter chips, and `Reset All`.

### 5.4 Interactive & Workflow Components
13. **`ConnectionRequestModal`:** Auth-gated modal letting users select their sending role, enter structured intent/budget context (`amountMinor` + `currency`), preview remaining monthly quota, and submit a connection request.
14. **`MessageThread` & `InboxList`:** Split-pane conversation list and chat thread with opportunity context header, timestamps, block/report menu.
15. **`MultiStepFormWizard`:** Progress stepper used for Onboarding (`/onboarding`) and Listing Creation (`/dashboard/listings/new`) with draft auto-save and validation summaries.
16. **`FileDropzone`:** Drag-and-drop uploader separating **`public_media`** (images/brochure PDFs) from private **`verification_doc`** and **`confidential_doc`** uploads (with lock icon indicator).
17. **`ReportModal`:** Accessible modal for reporting listings, events, profiles, or messages with predefined categories and mandatory context.
18. **`EmptyState` & `ErrorBanner`:** Standardized zero-result, empty-inbox, and API-error cards with clear recovery CTAs.
19. **`DataTable` (Admin & Organiser):** Sortable, paginated table with bulk-safe actions, status filters, and row detail drawers.
