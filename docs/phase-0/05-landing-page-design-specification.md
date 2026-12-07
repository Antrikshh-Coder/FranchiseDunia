# 05 — Landing Page Design Specification: FranchiseDunia

**Document Status:** Phase 0 Draft  
**Last Updated:** 2026-12-05  
**Scope:** Full visual, structural, responsive, 3D scene, animation, and performance specification for the FranchiseDunia public landing page (`/`).

---

## 1. Visual Direction & Alignment with Reference Concept

The landing page translates the supplied visual concept into an accessible, fast-loading, production-grade Next.js experience:

- **Atmosphere & Backdrop:** Soft cool silver-blue sky gradient (`#E8F0FB` → `#DCE8FA`) transitioning into a subtle stylized global waterfront business skyline along the hero horizon, anchored by a deep navy (`#071530`) trust strip and clean `#F4F8FD` / `#FFFFFF` content sections below the fold.
- **3D Focal Point:** A glowing, slowly rotating **3D Earth** perched above a sleek holographic glass/metallic pedestal, wrapped in luminous electric-blue (`#4DA3FF` / `#7DD3FC`) orbital connection arcs and city node pulses.
- **Floating Glass Cards:** Four translucent dark-navy glassmorphism cards (`rgba(11, 31, 68, 0.74)` + `blur(14px)`) orbiting the globe, clickable as direct shortcuts into core verticals.
- **Glass Navigation Bar:** Floating pill-shaped frosted navbar centered at the top (`Home`, `Opportunities`, `Events`, `Network`, `About`, `Pricing`) with Search trigger, `Login`, and `Get Started →`.

### Crucial Integrity Adjustments vs. Visual Mockup

Per Phase 0 rules (**no fabricated counts, ratings, or unconfirmed claims**):
1. **Secondary CTA:** The mockup displays `"Watch Video"`. Per confirmed requirements, this **MUST** be `"List Your Business"` (linking to `/dashboard/listings/new` or `/auth/register?intent=list`).
2. **No Fabricated Counters on Floating Cards:** Replace placeholder figures (`5,000+ Brands`, `1,200+ Listings`, `2,500+ Opportunities`, `150+ Events`) with truthful descriptive sublabels (e.g., `"Global brands expanding"`, `"Verified & teaser exits"`, `"Cross-border alliances"`, `"Expos, summits & webinars"`).
3. **No Fabricated Bottom Metrics Strip:** Replace hardcoded claims (`100+ Countries`, `50K+ Business Connections`, `10K+ Opportunities`, `4.8/5 User Rating`) with a **Value & Trust Bar** (`Connect • Collaborate • Grow` + `Admin-Verified Listings` + `6 Opportunity Verticals` + `Global Discovery`). Live counts may be introduced only in later phases when dynamically queried from real production records and above meaningful thresholds.
4. **Success Stories Gating:** The *Business Success Stories* section is rendered **only when genuine, verified, approved stories exist in the CMS/database** (hidden cleanly by default at initial launch).

---

## 2. Exact Hero Copy & Interactive Elements

- **Status Eyebrow Pill:** `[Globe Icon] Global Business Ecosystem [Green Pulse Dot]`
- **Hero Headline (`<h1>`):**
  > **Discover Opportunities.**  
  > **Build Your *Future*.**  
  *(Deep navy `#0B1F44`, with `"Future."` in electric blue `#1D7AFC` and a subtle curved `#1D7AFC` underline SVG).*
- **Supporting Copy:**
  > Explore franchise opportunities, businesses for sale, investments, and strategic partnerships — all in one global ecosystem.
- **Primary CTA:** `Explore Opportunities →` (Solid deep royal-blue pill `#0F4EC7` → `#0B1F44`, routes to `/opportunities`).
- **Secondary CTA:** `List Your Business` (Frosted glass outline pill `#FFFFFF` / `#D1DDF0` border, routes to `/dashboard/listings/new` or `/auth/register?intent=list`).
- **4 Floating Globe Cards (Desktop/Tablet Overlay):**
  1. **Franchise Opportunities** — *"Explore expanding global brands"* → `/opportunities/franchises`
  2. **Businesses for Sale** — *"Discover established businesses"* → `/opportunities/businesses-for-sale`
  3. **Strategic Partnerships** — *"Build cross-border alliances"* → `/opportunities/partnerships`
  4. **Upcoming Events** — *"Global expos & summits"* → `/events`

---

## 3. Full Landing Page Section Architecture (Top to Bottom)

| Order | Section | Purpose & Content | Data Source / Integrity Rule |
| :--- | :--- | :--- | :--- |
| **1** | **Floating Glass Header** | Logo + 6 nav links (`Home`, `Opportunities ▾`, `Events`, `Network ▾`, `About`, `Pricing`) + Search icon + `Login` + `Get Started →`. | Static nav + live auth state |
| **2** | **Cinematic Hero + 3D Globe** | Split layout: Left column copy/CTAs; Right column 3D Earth + orbital arcs + 4 floating glass cards; subtle horizon skyline illustration. | Static copy + dynamic/lazy 3D canvas |
| **3** | **Category Navigation Dock** | Floating frosted glass 6-column horizontal dock anchored at bottom of hero: `Franchises`, `Businesses for Sale`, `Joint Ventures`, `Partnerships`, `Investments`, `Events` (each with crisp icon, title, 3–4 word subtitle). | Static taxonomy linked to `/opportunities/[category]` & `/events` |
| **4** | **Deep Navy Trust & Tagline Strip** | Dark `#071530` wave bar featuring core value pillars (`Admin-Approved Verification`, `Public Discovery, Verified Connections`, `Multi-Role Ecosystem`) and `Connect • Collaborate • Grow`. | Static until genuine verified metrics exist |
| **5** | **Featured Opportunities** | 3-to-4-column grid of `OpportunityCard`s across categories, showing `Verified` and `Featured` (**MVP admin editorial curation only**, never paid in MVP) tags independently. Includes `"View All Opportunities →"` link. | Live MongoDB query (`status: "published"`, `editorialFeatured.isFeatured: true` or latest verified). *Empty state:* If `< 3` listings exist pre-seed, hide or show onboarding CTA. |
| **6** | **Popular Business Categories** | Interactive 6–8 sector cards (e.g., Food & Beverage, Retail, Technology & SaaS, Healthcare & Wellness, Education, Logistics & B2B Services, Hospitality, Manufacturing) linking directly to filtered discovery views. | Live `opportunity_categories` collection |
| **7** | **How FranchiseDunia Works** | Clean 3-step visual flow with role toggle (`For Opportunity Seekers` vs. `For Brands & Sellers`): `1. Discover Globally` → `2. Verify & Compare` → `3. Connect & Grow`. | Static explanatory copy |
| **8** | **Upcoming Exhibitions & Events** | Horizontal 3-card showcase of upcoming global expos, virtual pitch summits, and conferences with timezone-aware dates, `Free RSVP` / `External Registration` tags, and clear registration CTAs. | Live MongoDB `events` (`status: "published"`, `startAt >= now`). Hidden or replaced with "Host an Event" CTA if 0 upcoming events exist. |
| **9** | **Why Choose FranchiseDunia** | 4-pillar grid: *Unified Global Ecosystem*, *Independent Admin Verification*, *Confidential Deal Protection*, *Purpose-Built B2B Networking*. | Static copy |
| **10** | **Business Success Stories** *(Conditional)* | Carousel/grid of real case studies. **Strictly gated by `featureFlag && genuineStories.length > 0`** so zero fabricated testimonials ever appear. | CMS/DB verified stories only |
| **11** | **Final Call to Action** | High-contrast navy gradient banner: *"Ready to Explore or Expand Globally?"* with `Explore Opportunities` and `Create Free Account` / `List Your Business`. | Static |
| **12** | **Global Footer** | Links, newsletter/contact links, legal pages, and **Mandatory Financial & Investment Non-Guarantee Disclaimer**. | Static |

---

## 4. Responsive Layout Specifications

### 4.1 Desktop (`>= 1024px` / `lg`, `xl`, `2xl`)
- **Navbar:** Centered floating pill (`max-width: 720px`) alongside left Logo and right Search/`Login`/`Get Started` cluster.
- **Hero (`min-height: 760px`, capped cleanly for `1080p` and `768p` laptops):** 12-column grid — `Cols 1–5` hold badge, `<h1>`, subtitle, and dual CTA pills; `Cols 6–12` host the interactive 3D Globe canvas with the 4 floating glass cards positioned asymmetrically around the globe (`top-left`, `bottom-left`, `top-right`, `bottom-right` without overlapping the hero text).
- **Category Dock:** Overlapping the lower hero horizon (`6-column` horizontal grid inside a single frosted glass container).
- **Below-the-fold grids:** 3–4 columns for Featured Opportunities, 4 columns for Categories, 3 columns for Events.

### 4.2 Tablet (`768px – 1023px` / `md`)
- **Navbar:** Logo left, condensed nav or hamburger menu drawer right + `Login` / `Get Started`.
- **Hero:** Two-row balanced composition or `6/6` split with scaled-down 3D globe (`340px` diameter) and 2×2 grid of floating cards placed cleanly below or flanking the globe so text never collides.
- **Category Dock:** `3×2` grid inside the frosted container.
- **Below-the-fold grids:** 2-column grids for cards.

### 4.3 Mobile (`< 768px` / `xs`, `sm`)
- **Navbar:** Compact `60px` glass header with Brand Logo, Search icon button, and Hamburger Drawer button (`Login` and `Get Started` inside header/drawer).
- **Hero:** Single-column vertical stack:
  1. Ecosystem badge + Headline (`34px`) + Supporting copy + Full-width stacked or side-by-side CTAs (`Explore Opportunities`, `List Your Business`).
  2. **Simplified Visual / Static Fallback:** Replace heavy real-time WebGL globe with a crisp **high-DPI static/CSS-animated globe render (WebP/AVIF)** or ultra-lightweight 2D/CSS orbital graphic (zero heavy GPU drain on mobile batteries, instant LCP).
  3. **2×2 Compact Grid** of the 4 glass opportunity shortcut cards directly below the visual.
- **Category Dock:** Horizontal snap-scrolling strip or `2×3` compact tile grid.
- **Below-the-fold grids:** Single-column vertical cards or horizontal swipe carousels (`scroll-snap-type: x mandatory`).

---

## 5. 3D Scene & Animation Evaluation and Specifications

### 5.1 Library Evaluation (Supporting Libraries Only)

| Library | Role in Frontend | Evaluation & Recommendation |
| :--- | :--- | :--- |
| **Three.js** (`three`) | Core WebGL rendering engine | **Recommended (Desktop/Tablet only, lazy-loaded).** Industry standard for globe geometry, custom atmosphere shaders, and orbital curves. |
| **React Three Fiber** (`@react-three/fiber`) | Declarative React reconciler for Three.js | **Recommended.** Cleanly integrates the 3D scene into Next.js React component lifecycle, Suspense boundaries, and unmount cleanup (preventing WebGL context leaks). |
| **Drei** (`@react-three/drei`) | Helper abstractions (`Html`, `Line`, `Sparkles`, `OrbitControls` / `Float`) | **Selective Use Only.** Use lightweight helpers (`Line` / `QuadraticBezierLine`, `Float`) selectively; avoid heavy post-processing bundles (`EffectComposer` bloom passes) if they bloat bundle size or hurt FPS—prefer custom additive glow sprite/Fresnel shader on the globe instead. |
| **GSAP** (`gsap` + `ScrollTrigger`) | Imperative timeline & scroll choreography | **Optional / Selective.** Evaluate vs. pure CSS + IntersectionObserver / `framer-motion`. Use **GSAP** only if complex multi-step scroll-scrubbed timelines are needed; otherwise CSS transitions + lightweight `IntersectionObserver` (or `motion/react`) keeps bundle size leaner and avoids ScrollTrigger SSR hydration friction in Next.js. If GSAP is adopted, load lazily on client only and respect `gsap.matchMedia()` for reduced motion. |

### 5.2 3D Globe Scene Architecture (`HeroGlobeCanvas`)
- **Geometry & Textures:**
  - Low-poly optimized sphere (`48×48` segments) with compressed Earth night-lights / continent mask texture (`WebP`/`KTX2`, `< 150 KB` total texture payload).
  - Custom Fresnel atmosphere rim shader (`#1D7AFC` → `#7DD3FC`) simulating the glowing cyan-blue aura without expensive multi-pass bloom.
  - Holographic pedestal ring beneath the globe (`TorusGeometry` / subtle additive ring meshes).
- **Animated Connection Lines:**
  - 6–8 `QuadraticBezierLine` / glowing arc splines connecting major global commerce hubs (e.g., New York, London, Dubai, Mumbai, Singapore, Tokyo, São Paulo, Sydney) with animated dash/pulse shader traveling along each arc.
- **Motion & Interaction:**
  - **Base Rotation:** Slow, calm continuous Y-axis rotation (`~0.08 rad/s`).
  - **Mouse Parallax:** Subtle pointer-driven tilt (`±6°` max on X/Y damped with `lerp`) on desktop; **no free-spin hijack** of page scroll (`enableZoom={false}`, `enablePan={false}`).
  - **Framerate Cap:** Pause `useFrame` rendering automatically when the hero scrolls out of viewport (`IntersectionObserver`) or when browser tab is hidden (`visibilitychange`).

### 5.3 Scroll & Micro-Interaction Specifications
- **Hero Entrance (0–600ms):** Crisp staggered fade-up (`opacity 0→1`, `translateY 12px→0`) on headline, copy, and CTAs—never blocking initial text visibility (`<h1>` must render immediately for fast LCP, never wait on WebGL load).
- **Below-the-fold Reveals:** Subtle `200ms–350ms` cubic-bezier (`0.22, 1, 0.36, 1`) fade-in triggered once via `IntersectionObserver`.
- **Hover States:** Opportunity cards lift `translateY(-4px)` with `shadow-card-hover` transition (`180ms`); CTA buttons shift gradient luminosity cleanly.

---

## 6. Loading, Fallbacks, Reduced Motion & Performance Budget

### 6.1 Progressive Loading & Fallback Matrix

| Condition | Behavior |
| :--- | :--- |
| **Initial SSR / Hydration (0ms)** | Render full hero text, CTAs, category dock, and a **pre-rendered high-resolution placeholder backdrop image** of the globe immediately—zero layout shift (CLS `0.00`). |
| **Desktop WebGL Ready** | Dynamically import `HeroGlobeCanvas` via `next/dynamic({ ssr: false })` after main text hydration; cross-fade WebGL canvas smoothly over the static poster (`300ms`). |
| **Mobile (`< 768px`) or Low-End GPU** | Skip Three.js bundle download completely; display the lightweight static/CSS-glow globe illustration so mobile LCP stays fast and battery/data usage stays minimal. |
| **WebGL Context Lost / Unsupported** | ErrorBoundary + `webglcontextlost` listener gracefully retains the static globe poster with zero broken UI. |
| **`prefers-reduced-motion: reduce`** | Disable globe auto-rotation, disable mouse parallax, disable floating card bobbing, disable arc pulse animations, and replace scroll reveals with instant static opacity. |

### 6.2 Core Web Vitals & Asset Targets (Phase 0 Engineering Targets)
- **LCP (Largest Contentful Paint):** `< 2.5s` on 4G mobile (achieved by SSR `<h1>` + optimized poster image; Three.js deferred off critical path).
- **CLS (Cumulative Layout Shift):** `< 0.05` (fixed aspect-ratio containers for 3D stage and card images; `next/font` swap).
- **INP (Interaction to Next Paint):** `< 200ms` (pausing 3D render loop off-screen keeps main thread responsive during scrolling).
- **Initial JS Budget (Mobile):** Target `< 180 KB` gzipped excluding deferred desktop-only 3D chunk.
